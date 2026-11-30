// Spoločný skript pre všetky stránky: načíta navigáciu z topbar.html
// a zobrazí meno prihláseného používateľa zo sessionStorage (bonusová úloha).

function zobrazPrihlaseneho() {
  const info = document.getElementById("prihlasenyInfo");
  if (!info) return;

  const ulozeny = sessionStorage.getItem("prihlasenyPouzivatel");
  info.innerHTML = "";

  if (ulozeny) {
    const pouzivatel = JSON.parse(ulozeny);
    info.textContent = `Prihlásený: ${pouzivatel.meno}`;
  } else {
    const odkaz = document.createElement("a");
    odkaz.href = "prihlasenie.html";
    odkaz.textContent = "Nie ste prihlásený – prihlásiť sa";
    info.appendChild(odkaz);
  }
}

fetch("topbar.html")
  .then(odpoved => odpoved.text())
  .then(html => {
    document.body.insertAdjacentHTML("afterbegin", html);

    // zvýrazní odkaz aktuálnej stránky
    const aktualna = location.pathname.split("/").pop() || "knihy.html";
    document.querySelectorAll(".topbar a").forEach(a => {
      if (a.getAttribute("href") === aktualna) a.classList.add("aktivny");
    });

    zobrazPrihlaseneho();
  });
