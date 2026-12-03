const formular = document.getElementById("formular");
const zoznam = document.getElementById("zoznam");
const sprava = document.getElementById("sprava");
const nadpis = document.getElementById("nadpisFormulara");
const tlacidloUlozit = document.getElementById("ulozit");
const tlacidloZrusit = document.getElementById("zrusit");
const poleCena = document.getElementById("cena");

// null = pridávame novú knihu, číslo = upravujeme knihu s týmto ID
let upravovaneId = null;

function ukazSpravu(text, chyba = false) {
  sprava.textContent = text;
  sprava.className = chyba ? "chyba" : "ok";
}

async function nacitajKnihy() {
  // Cvičenie 10: aktuálne hodnoty filtra a zoradenia posielame na server
  const hladat = document.getElementById("hladatInput").value;
  const zoradit = document.getElementById("zoraditSelect").value;
  const smer = document.getElementById("smerSelect").value;

  const params = new URLSearchParams({ hladat, zoradit, smer });

  // Cvičenie 11: posledný filter si zapamätáme v localStorage
  localStorage.setItem("poslednyFilter", JSON.stringify({ hladat, zoradit, smer }));

  try {
    const odpoved = await fetch("/api/knihy?" + params.toString());
    if (!odpoved.ok) throw new Error(await odpoved.text());
    const knihy = await odpoved.json();

    zoznam.innerHTML = "";

    if (knihy.length === 0) {
      zoznam.innerHTML = '<tr><td colspan="8" class="prazdne">Žiadna kniha nezodpovedá filtru.</td></tr>';
      return;
    }

    knihy.forEach(kniha => {
      const riadok = document.createElement("tr");

      [kniha.id, kniha.nazov, kniha.autor, kniha.rok,
       kniha.cena, kniha.kategoria, kniha.pocet_kusov].forEach(hodnota => {
        const bunka = document.createElement("td");
        bunka.textContent = hodnota;
        riadok.appendChild(bunka);
      });

      const akcia = document.createElement("td");
      akcia.className = "akcia";
      akcia.appendChild(tlacidlo("Požičať", () => pozicajKnihu(kniha.id), "pozicat"));
      akcia.appendChild(tlacidlo("Upraviť", () => zacniUpravu(kniha)));
      akcia.appendChild(tlacidlo("−1 €", () => zmenCenu(kniha.id, -1)));
      akcia.appendChild(tlacidlo("+1 €", () => zmenCenu(kniha.id, 1)));
      akcia.appendChild(tlacidlo("Vymazať", () => vymazKnihu(kniha.id), "vymazat"));
      riadok.appendChild(akcia);

      zoznam.appendChild(riadok);
    });
  } catch (chyba) {
    ukazSpravu("Knihy sa nepodarilo načítať. Beží server a MySQL v XAMPP?", true);
  }
}

function tlacidlo(text, akcia, trieda = "") {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = text;
  if (trieda) btn.className = trieda;
  btn.addEventListener("click", akcia);
  return btn;
}

// Úprava: knihu načítame do formulára
function zacniUpravu(kniha) {
  upravovaneId = kniha.id;
  document.getElementById("nazov").value = kniha.nazov;
  document.getElementById("autor").value = kniha.autor;
  document.getElementById("rok").value = kniha.rok;
  poleCena.value = kniha.cena;
  poleCena.disabled = true; // cena sa mení tlačidlami −1 € / +1 €

  nadpis.textContent = `Upraviť knihu (ID ${kniha.id})`;
  tlacidloUlozit.textContent = "Uložiť zmeny";
  tlacidloZrusit.hidden = false;
  formular.closest(".panel").classList.add("uprava");
  formular.scrollIntoView({ behavior: "smooth" });
}

function ukonciUpravu() {
  upravovaneId = null;
  formular.reset();
  poleCena.disabled = false;
  nadpis.textContent = "Pridať knihu";
  tlacidloUlozit.textContent = "Pridať knihu";
  tlacidloZrusit.hidden = true;
  formular.closest(".panel").classList.remove("uprava");
}

tlacidloZrusit.addEventListener("click", ukonciUpravu);

// Cvičenie 11: požičanie knihy – server zistí používateľa z HttpOnly cookie
async function pozicajKnihu(id) {
  const res = await fetch("/api/vypozicky", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kniha_id: id })
  });
  const msg = await res.text();
  alert(msg);
  if (res.ok) nacitajKnihy();
}

async function zmenCenu(id, zmena) {
  const odpoved = await fetch(`/api/knihy/${id}/cena`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ zmena: zmena })
  });
  ukazSpravu(await odpoved.text() || "Kniha sa nenašla", !odpoved.ok);
  nacitajKnihy(); // filter aj zoradenie zostanú zachované
}

async function vymazKnihu(id) {
  if (!confirm("Naozaj vymazať túto knihu?")) return;
  const odpoved = await fetch(`/api/knihy/${id}`, { method: "DELETE" });
  ukazSpravu(await odpoved.text(), !odpoved.ok);
  if (id === upravovaneId) ukonciUpravu();
  nacitajKnihy();
}

formular.addEventListener("submit", async event => {
  event.preventDefault();

  const nazov = document.getElementById("nazov").value;
  const autor = document.getElementById("autor").value;
  const rok = Number(document.getElementById("rok").value);

  let odpoved;

  if (upravovaneId !== null) {
    // PUT – zmena názvu, autora a roku
    odpoved = await fetch(`/api/knihy/${upravovaneId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nazov, autor, rok })
    });
  } else {
    // POST – nová kniha
    const kniha = {
      nazov: nazov,
      autor: autor,
      rok: rok,
      cena: Number(poleCena.value)
    };
    odpoved = await fetch("/api/knihy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(kniha)
    });
  }

  ukazSpravu(await odpoved.text() || "Kniha sa nenašla", !odpoved.ok);
  if (odpoved.ok) ukonciUpravu();
  nacitajKnihy();
});

// Cvičenie 10: reakcia na zmenu filtra alebo zoradenia
document.getElementById("hladatInput").addEventListener("input", nacitajKnihy);
document.getElementById("zoraditSelect").addEventListener("change", nacitajKnihy);
document.getElementById("smerSelect").addEventListener("change", nacitajKnihy);

document.getElementById("resetFilterBtn").addEventListener("click", () => {
  document.getElementById("hladatInput").value = "";
  document.getElementById("zoraditSelect").value = "id";
  document.getElementById("smerSelect").value = "ASC";
  nacitajKnihy();
});

// Cvičenie 11: obnovenie posledného filtra z localStorage
const poslednyFilter = localStorage.getItem("poslednyFilter");
if (poslednyFilter) {
  const { hladat, zoradit, smer } = JSON.parse(poslednyFilter);
  document.getElementById("hladatInput").value = hladat || "";
  document.getElementById("zoraditSelect").value = zoradit || "id";
  document.getElementById("smerSelect").value = smer || "ASC";
}

nacitajKnihy();
