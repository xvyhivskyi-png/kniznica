const infoEl = document.getElementById("vystupInfo");
const theadEl = document.getElementById("vystupHead");
const tbodyEl = document.getElementById("vystupBody");
const vymazatVrateneBtn = document.getElementById("vymazatVrateneBtn");

async function nacitajVystup(typ, nazovZostavy) {
  // Uloženie posledného výstupu do localStorage
  localStorage.setItem("poslednyVystup", JSON.stringify({ typ, nazovZostavy }));

  vymazatVrateneBtn.hidden = typ !== "moje-vypozicky";

  const odpoved = await fetch("/api/vystupy/" + typ);
  if (!odpoved.ok) {
    infoEl.textContent = await odpoved.text();
    theadEl.innerHTML = "";
    tbodyEl.innerHTML = "";
    vymazatVrateneBtn.hidden = true;
    return;
  }

  const data = await odpoved.json();
  infoEl.textContent = `Zostava: ${nazovZostavy} | Počet záznamov: ${data.length}`;

  theadEl.innerHTML = "";
  tbodyEl.innerHTML = "";

  if (data.length === 0) return;

  // Automatické vytvorenie hlavičky podľa stĺpcov zo SELECTu
  const stlpce = Object.keys(data[0]);
  const trHead = document.createElement("tr");
  stlpce.forEach(stlpec => {
    const th = document.createElement("th");
    th.textContent = stlpec;
    trHead.appendChild(th);
  });
  if (typ === "moje-vypozicky") {
    const th = document.createElement("th");
    th.textContent = "akcia";
    trHead.appendChild(th);
  }
  theadEl.appendChild(trHead);

  // Vykreslenie jednotlivých riadkov
  data.forEach(riadok => {
    const tr = document.createElement("tr");
    stlpce.forEach(stlpec => {
      const td = document.createElement("td");
      let hodnota = riadok[stlpec];
      if (hodnota === null) hodnota = "NULL";
      else if (stlpec.startsWith("datum")) hodnota = String(hodnota).slice(0, 10);
      td.textContent = hodnota;
      tr.appendChild(td);
    });

    // Pri mojich výpožičkách pridáme tlačidlo na vrátenie knihy (UPDATE)
    if (typ === "moje-vypozicky") {
      const td = document.createElement("td");
      td.className = "akcia";
      if (!riadok.vratena) {
        const vratitBtn = document.createElement("button");
        vratitBtn.type = "button";
        vratitBtn.textContent = "Vrátiť";
        vratitBtn.onclick = async () => {
          const res = await fetch(`/api/vypozicky/${riadok.vypozicka_id}/vratit`, { method: "PATCH" });
          alert(await res.text());
          nacitajVystup(typ, nazovZostavy);
        };
        td.appendChild(vratitBtn);
      } else {
        td.textContent = "vrátená";
      }
      tr.appendChild(td);
    }

    tbodyEl.appendChild(tr);
  });
}

// Vymazanie vrátených výpožičiek prihláseného používateľa (DELETE)
vymazatVrateneBtn.addEventListener("click", async () => {
  if (!confirm("Naozaj vymazať všetky vrátené výpožičky?")) return;
  const res = await fetch("/api/vypozicky/vratene", { method: "DELETE" });
  alert(await res.text());
  nacitajVystup("moje-vypozicky", "5. Moje výpožičky (Cookie + JOIN)");
});

// Priradenie udalostí tlačidlám
document.querySelectorAll("#vystupyTlacidla button").forEach(btn => {
  btn.addEventListener("click", () => {
    nacitajVystup(btn.dataset.typ, btn.textContent);
  });
});

// Po obnovení stránky automaticky načítame poslednú otvorenú zostavu z localStorage
const ulozenyVystup = localStorage.getItem("poslednyVystup");
if (ulozenyVystup) {
  const { typ, nazovZostavy } = JSON.parse(ulozenyVystup);
  nacitajVystup(typ, nazovZostavy);
}
