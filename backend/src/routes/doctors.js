import { Router } from "express";
import db from "../config/database.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", (_req, res) => {
  const doctors = db.prepare(
    "SELECT id, name, specialty, bio, image_url FROM doctors WHERE is_active = 1 ORDER BY name"
  ).all();
  res.json({ doctors });
});

router.post("/", authenticate, requireAdmin, (req, res) => {
  const name = String(req.body.name || "").trim();
  const specialty = String(req.body.specialty || "").trim();
  const bio = String(req.body.bio || "").trim();
  const imageUrl = String(req.body.image_url || "").trim();
  if (!name || !specialty) return res.status(400).json({ message: "Doctor name and specialty are required." });
  const result = db.prepare(
    "INSERT INTO doctors (name, specialty, bio, image_url) VALUES (?, ?, ?, ?)"
  ).run(name, specialty, bio, imageUrl);
  res.status(201).json({ doctor: db.prepare("SELECT id, name, specialty, bio, image_url FROM doctors WHERE id = ?").get(result.lastInsertRowid) });
});

router.patch("/:id", authenticate, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const current = db.prepare("SELECT * FROM doctors WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ message: "Doctor not found." });
  const name = req.body.name === undefined ? current.name : String(req.body.name).trim();
  const specialty = req.body.specialty === undefined ? current.specialty : String(req.body.specialty).trim();
  const bio = req.body.bio === undefined ? current.bio : String(req.body.bio).trim();
  const imageUrl = req.body.image_url === undefined ? current.image_url : String(req.body.image_url).trim();
  const isActive = req.body.is_active === undefined ? current.is_active : (req.body.is_active ? 1 : 0);
  if (!name || !specialty) return res.status(400).json({ message: "Doctor name and specialty are required." });
  db.prepare("UPDATE doctors SET name=?, specialty=?, bio=?, image_url=?, is_active=? WHERE id=?")
    .run(name, specialty, bio, imageUrl, isActive, id);
  res.json({ doctor: db.prepare("SELECT id, name, specialty, bio, image_url, is_active FROM doctors WHERE id=?").get(id) });
});

export default router;