const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Pripojenie k MySQL z XAMPP (predvolene root bez hesla)
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "kniznica_db"
});

db.connect(error => {
  if (error) {
    console.error("Nepodarilo sa pripojiť k databáze:", error.message);
    return;
  }
  console.log("Pripojené k databáze kniznica_db");
});

app.get("/", (req, res) => {
  res.redirect("/knihy.html");
});

// ===================== KNIHY =====================

// Zoznam kníh s filtrovaním a zoraďovaním (?hladat=...&zoradit=...&smer=...)
app.get("/api/knihy", (req, res) => {
  const hladat = (req.query.hladat || "").trim();
  const zoradit = req.query.zoradit || "id";
  const smer = req.query.smer === "DESC" ? "DESC" : "ASC";

  // Whitelist povolených stĺpcov pre ORDER BY (ochrana pred SQL Injection)
  const povoleneStlpce = ["id", "nazov", "autor", "rok", "cena"];
  const stlpec = povoleneStlpce.includes(zoradit) ? zoradit : "id";

  let sql = "SELECT * FROM knihy";
  const parametre = [];

  if (hladat !== "") {
    sql += " WHERE nazov LIKE ? OR autor LIKE ?";
    parametre.push(`%${hladat}%`, `%${hladat}%`);
  }

  sql += ` ORDER BY ${stlpec} ${smer}`;

  db.query(sql, parametre, (error, knihy) => {
    if (error) return res.status(500).send("Chyba SQL");
    res.json(knihy);
  });
});

// Pridanie knihy
app.post("/api/knihy", (req, res) => {
  const { nazov, autor, rok, cena } = req.body;
  const sql =
    "INSERT INTO knihy (nazov, autor, rok, cena) VALUES (?, ?, ?, ?)";

  db.query(sql, [nazov, autor, rok, cena], error => {
    if (error) return res.status(500).send("Chyba SQL");
    res.send("Kniha pridana");
  });
});

// Vymazanie knihy
app.delete("/api/knihy/:id", (req, res) => {
  db.query("DELETE FROM knihy WHERE id = ?", [req.params.id], (error, vysledok) => {
    if (error) return res.status(500).send("Chyba SQL");
    if (!vysledok.affectedRows) return res.sendStatus(404);
    res.send("Kniha vymazana");
  });
});

// Zmena ceny
app.patch("/api/knihy/:id/cena", (req, res) => {
  const zmena = Number(req.body.zmena);
  if (!Number.isFinite(zmena))
    return res.status(400).send("Neplatna zmena");
  const sql = "UPDATE knihy SET cena = cena + ? WHERE id = ?";
  db.query(sql, [zmena, req.params.id], (error, vysledok) => {
    if (error) return res.status(500).send("Chyba SQL");
    if (!vysledok.affectedRows) return res.sendStatus(404);
    res.send("Cena zmenena");
  });
});

// Úprava názvu, autora a roku
app.put("/api/knihy/:id", (req, res) => {
  const { nazov, autor, rok } = req.body;
  if (!nazov || !autor || !Number.isInteger(rok))
    return res.status(400).send("Neplatne udaje");
  const sql =
    "UPDATE knihy SET nazov = ?, autor = ?, rok = ? WHERE id = ?";
  db.query(sql, [nazov, autor, rok, req.params.id],
    (error, vysledok) => {
      if (error) return res.status(500).send("Chyba SQL");
      if (!vysledok.affectedRows) return res.sendStatus(404);
      res.send("Kniha upravena");
    });
});

// ===================== POUŽÍVATELIA =====================

// 1. Zoznam používateľov (bez stĺpca heslo_hash!)
app.get("/api/pouzivatelia", (req, res) => {
  const sql = "SELECT id, meno, email FROM pouzivatelia ORDER BY id ASC";
  db.query(sql, (error, pouzivatelia) => {
    if (error) return res.status(500).send("Chyba SQL");
    res.json(pouzivatelia);
  });
});

// 2. Registrácia nového používateľa s hashovaním hesla
app.post("/api/pouzivatelia", async (req, res) => {
  const { meno, email, heslo } = req.body;

  if (!meno || !email || !heslo) {
    return res.status(400).send("Vyplnte meno, e-mail aj heslo");
  }
  if (heslo.length < 6) {
    return res.status(400).send("Heslo musi mat aspon 6 znakov");
  }

  try {
    const hesloHash = await bcrypt.hash(heslo, 10);
    const sql =
      "INSERT INTO pouzivatelia (meno, email, heslo_hash) VALUES (?, ?, ?)";
    db.query(sql, [meno.trim(), email.trim(), hesloHash], error => {
      if (error) {
        if (error.code === "ER_DUP_ENTRY") {
          return res.status(409).send("Pouzivatel s tymto e-mailom uz existuje");
        }
        return res.status(500).send("Chyba SQL");
      }
      res.status(201).send("Pouzivatel bol uspesne zaregistrovany");
    });
  } catch (err) {
    res.status(500).send("Chyba pri spracovani hesla");
  }
});

// 3. Vymazanie používateľa podľa ID
app.delete("/api/pouzivatelia/:id", (req, res) => {
  const sql = "DELETE FROM pouzivatelia WHERE id = ?";
  db.query(sql, [req.params.id], (error, vysledok) => {
    if (error) return res.status(500).send("Chyba SQL");
    if (!vysledok.affectedRows) return res.sendStatus(404);
    res.send("Pouzivatel vymazany");
  });
});

// 4. Overenie prihlasovacích údajov
app.post("/api/prihlasenie", (req, res) => {
  const { email, heslo } = req.body;

  if (!email || !heslo) {
    return res.status(400).json({ sprava: "Zadajte e-mail aj heslo" });
  }

  const sql = "SELECT * FROM pouzivatelia WHERE email = ?";
  db.query(sql, [email.trim()], async (error, vysledok) => {
    if (error) return res.status(500).json({ sprava: "Chyba SQL" });

    // E-mail v databáze neexistuje
    if (vysledok.length === 0) {
      return res.status(401).json({ sprava: "Nespravny e-mail alebo heslo" });
    }

    const pouzivatel = vysledok[0];
    const zhoda = await bcrypt.compare(heslo, pouzivatel.heslo_hash);

    if (!zhoda) {
      return res.status(401).json({ sprava: "Nespravny e-mail alebo heslo" });
    }

    res.json({
      sprava: "Prihlasenie uspesne",
      pouzivatel: {
        id: pouzivatel.id,
        meno: pouzivatel.meno,
        email: pouzivatel.email
      }
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server beží na http://localhost:${PORT}`);
});
