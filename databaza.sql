-- XAMPP -> phpMyAdmin -> záložka SQL
-- Ak už databázu kniznica_db s tabuľkou knihy (aj so stĺpcom cena) máš,
-- spusti iba časti "Cvičenie 10" / "Cvičenie 11", ktoré ešte nemáš.

CREATE DATABASE IF NOT EXISTS kniznica_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_slovak_ci;
USE kniznica_db;

CREATE TABLE IF NOT EXISTS knihy (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nazov VARCHAR(255) NOT NULL,
  autor VARCHAR(255) NOT NULL,
  rok INT NOT NULL,
  cena DECIMAL(10,2) NOT NULL DEFAULT 0.00
);

INSERT INTO knihy (nazov, autor, rok, cena) VALUES
  ('Hobit', 'J. R. R. Tolkien', 1937, 12.50),
  ('1984', 'George Orwell', 1949, 9.90),
  ('Duna', 'Frank Herbert', 1965, 18.00);

-- Cvičenie 10: tabuľka používateľov
CREATE TABLE IF NOT EXISTS pouzivatelia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meno VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  heslo_hash VARCHAR(255) NOT NULL,
  vytvoreny TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cvičenie 11: výpožičky, počet kusov a kategória
CREATE TABLE IF NOT EXISTS vypozicky (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pouzivatel_id INT NOT NULL,
  kniha_id INT NOT NULL,
  datum_vypozicky DATE NOT NULL,
  vratena BOOLEAN NOT NULL DEFAULT FALSE
);

ALTER TABLE knihy
  ADD COLUMN pocet_kusov INT NOT NULL DEFAULT 3,
  ADD COLUMN kategoria VARCHAR(50) NOT NULL DEFAULT 'Beletria';

ALTER TABLE vypozicky
  ADD COLUMN poznamka VARCHAR(200);

UPDATE knihy SET kategoria = 'Fantasy', pocet_kusov = 4 WHERE nazov LIKE '%Hobit%';
UPDATE knihy SET kategoria = 'Sci-Fi', pocet_kusov = 2 WHERE nazov LIKE '%1984%' OR nazov LIKE '%Duna%';

-- Testovacie výpožičky pre používateľa s id = 1
-- (id kníh 1, 2, 3 musia v tabuľke knihy existovať)
INSERT INTO vypozicky (pouzivatel_id, kniha_id, datum_vypozicky, vratena, poznamka) VALUES
  (4, 1, '2026-11-10', FALSE, 'Predlzena vypozicka'),
  (4, 2, '2026-11-15', TRUE, NULL),
  (4, 3, '2026-11-22', FALSE, 'Poskodeny obal');
