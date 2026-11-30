-- XAMPP -> phpMyAdmin -> záložka SQL
-- Ak už databázu kniznica_db s tabuľkou knihy (aj so stĺpcom cena) máš,
-- spusti iba časť "Cvičenie 10" na konci.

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
