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

// Demo directory profiles. Replace these sample entries with your clinic's
// approved doctor roster and authorized portraits before using this site in production.
const demoDoctors = [
  ["Dr. Sarah Ahmed", "General Medicine", "Sample profile for primary care and preventive health.", "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Omar Hassan", "Cardiology", "Sample profile focused on heart health and cardiovascular care.", "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Mariam Ali", "Pediatrics", "Sample profile for children's health, growth and development.", "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Youssef Khaled", "Dermatology", "Sample profile for skin, hair and nail care.", "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Nour El Din", "Neurology", "Sample profile for brain, nerve and neurological care.", "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Farah Mostafa", "Orthopedics", "Sample profile for bones, joints and musculoskeletal care.", "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Karim Adel", "Dentistry", "Sample profile for preventive and general dental care.", "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Lina Samir", "Obstetrics & Gynecology", "Sample profile for women's health and wellness.", "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=720&q=85"],
  ["Dr. Amr Fathy", "Ophthalmology", "Sample profile for eye health and vision care.", "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=720&q=85"]
];
const insertDoctor = db.prepare(
  "INSERT INTO doctors (name, specialty, bio, image_url) SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM doctors WHERE name = ?)"
);
const seedDoctors = db.transaction(() => {
  for (const [name, specialty, bio, imageUrl] of demoDoctors) {
    insertDoctor.run(name, specialty, bio, imageUrl, name);
  }
});
seedDoctors();

// Backfill portraits for the original three demo rows in databases that were
// created before the expanded directory was added.
const backfillPortrait = db.prepare(
  "UPDATE doctors SET bio = ?, image_url = ? WHERE name = ? AND (image_url IS NULL OR image_url = '')"
);
backfillPortrait.run("Sample profile for primary care and preventive health.", demoDoctors[0][3], "Dr. Sarah Ahmed");
backfillPortrait.run("Sample profile focused on heart health and cardiovascular care.", demoDoctors[1][3], "Dr. Omar Hassan");
backfillPortrait.run("Sample profile for children's health, growth and development.", demoDoctors[2][3], "Dr. Mariam Ali");

export default db;