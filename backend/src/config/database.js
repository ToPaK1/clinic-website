import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const databaseFile = process.env.DATABASE_FILE || "./data/clinic.sqlite";
const absolutePath = path.resolve(databaseFile);
fs.mkdirSync(path.dirname(absolutePath), { recursive: true });

const db = new Database(absolutePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'patient' CHECK(role IN ('patient','admin')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    bio TEXT DEFAULT '',
    image_url TEXT DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id INTEGER NOT NULL REFERENCES doctors(id),
    appointment_date TEXT NOT NULL,
    appointment_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK(status IN ('pending','confirmed','cancelled','completed')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(doctor_id, appointment_date, appointment_time)
  );
`);

const doctorCount = db.prepare("SELECT COUNT(*) AS count FROM doctors").get().count;
if (doctorCount === 0) {
  const insert = db.prepare("INSERT INTO doctors (name, specialty, bio) VALUES (?, ?, ?)");
  const seed = db.transaction(() => {
    insert.run("Dr. Sarah Ahmed", "General Medicine", "Primary care and preventive health.");
    insert.run("Dr. Omar Hassan", "Cardiology", "Heart health and cardiovascular care.");
    insert.run("Dr. Mariam Ali", "Pediatrics", "Healthcare for infants, children and teens.");
  });
  seed();
}

export default db;