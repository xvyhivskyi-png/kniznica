const prihlasenieForm = document.getElementById("prihlasenieForm");
const vysledokEl = document.getElementById("vysledok");

// Stav prihlásenia zisťujeme zo servera (cookie user_id je HttpOnly,
// JavaScript ju nevie prečítať cez document.cookie)
function zobrazStavPrihlasenia() {
  fetch("/api/me")
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      if (!data || !data.prihlaseny) return;

      vysledokEl.innerHTML = "";
      const info = document.createElement("p");
      info.className = "ok";
      info.textContent = `Prihlásený používateľ: ${data.pouzivatel.meno} (${data.pouzivatel.email})`;

      const odhlasitBtn = document.createElement("button");
      odhlasitBtn.type = "button";
      odhlasitBtn.textContent = "Odhlásiť sa";
      odhlasitBtn.onclick = () => {
        fetch("/api/odhlasenie", { method: "POST" }).then(() => location.reload());
      };

      vysledokEl.appendChild(info);
      vysledokEl.appendChild(odhlasitBtn);
    });
}

prihlasenieForm.addEventListener("submit", async event => {
  event.preventDefault();

  const udaje = {
    email: document.getElementById("email").value,
    heslo: document.getElementById("heslo").value
  };

  const odpoved = await fetch("/api/prihlasenie", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(udaje)
  });

  const data = await odpoved.json();

  if (!odpoved.ok) {
    vysledokEl.innerHTML = "";
    const chyba = document.createElement("p");
    chyba.className = "chyba";
    chyba.textContent = data.sprava;
    vysledokEl.appendChild(chyba);
    return;
  }

  // Server nastavil HttpOnly cookie – obnovíme stránku, aby sa aktualizoval aj topbar
  location.reload();
});

zobrazStavPrihlasenia();
