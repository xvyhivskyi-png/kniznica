// Spoločný skript pre všetky stránky: načíta navigáciu z topbar.html,
// obnoví tému z localStorage a overí prihlásenie cez HttpOnly cookie.

function inicializujStav() {
  // 1. Obnovenie témy z localStorage
  const ulozenaTema = localStorage.getItem("tema");
  if (ulozenaTema === "dark") {
    document.body.classList.add("dark-mode");
  }

  const temaBtn = document.getElementById("temaBtn");
  if (temaBtn) {
    temaBtn.textContent = document.body.classList.contains("dark-mode") ? "Svetly rezim" : "Tmavy rezim";
    temaBtn.onclick = () => {
      document.body.classList.toggle("dark-mode");
      const jeTmavy = document.body.classList.contains("dark-mode");
      localStorage.setItem("tema", jeTmavy ? "dark" : "light");
      temaBtn.textContent = jeTmavy ? "Svetly rezim" : "Tmavy rezim";
    };
  }

  // 2. Overenie prihlásenia zo servera (HttpOnly cookie sa pošle automaticky)
  const stavEl = document.getElementById("stavPrihlasenia");
  if (!stavEl) return;

  fetch("/api/me")
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      stavEl.innerHTML = "";
      if (data && data.prihlaseny) {
        stavEl.append("Prihlaseny: ");
        const meno = document.createElement("strong");
        meno.textContent = data.pouzivatel.meno;
        stavEl.appendChild(meno);

        const odhlasitBtn = document.createElement("button");
        odhlasitBtn.type = "button";
        odhlasitBtn.textContent = "Odhlasit";
        odhlasitBtn.onclick = () => {
          fetch("/api/odhlasenie", { method: "POST" }).then(() => location.reload());
        };
        stavEl.appendChild(odhlasitBtn);
      } else {
        stavEl.innerHTML = '<a href="prihlasenie.html">Neprihlaseny</a>';
      }
    });
}

// topbar.html načítavame asynchrónne, preto inicializujStav() voláme až po jeho vložení
fetch("topbar.html")
  .then(odpoved => odpoved.text())
  .then(html => {
    document.body.insertAdjacentHTML("afterbegin", html);

    // zvýrazní odkaz aktuálnej stránky
    const aktualna = location.pathname.split("/").pop() || "knihy.html";
    document.querySelectorAll(".topbar a").forEach(a => {
      if (a.getAttribute("href") === aktualna) a.classList.add("aktivny");
    });

    inicializujStav();
  });
