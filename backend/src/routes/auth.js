import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2 || name.length > 80 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 72) {
      return res.status(400).json({ message: "Enter a valid name, email and password (8–72 characters)." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = db.prepare(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)"
    ).run(name, email, passwordHash);
    const user = { id: Number(result.lastInsertRowid), name, email, role: "patient" };
    return res.status(201).json({ message: "Account created.", token: createToken(user), user });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const record = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!record || !(await bcrypt.compare(password, record.password_hash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    const user = { id: record.id, name: record.name, email: record.email, role: record.role };
    return res.json({ message: "Login successful.", token: createToken(user), user });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", authenticate, (req, res) => {
  const user = db.prepare("SELECT id, name, email, role, created_at FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  return res.json({ user });
});

export default router;