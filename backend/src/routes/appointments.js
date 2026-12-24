import { Router } from "express";
import db from "../config/database.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", (req, res) => {
  const admin = req.user.role === "admin";
  const appointments = db.prepare(`
    SELECT a.id, a.patient_id, u.name AS patient_name, a.doctor_id,
           d.name AS doctor_name, d.specialty, a.appointment_date,
           a.appointment_time, a.status, a.created_at
    FROM appointments a
    JOIN users u ON u.id = a.patient_id
    JOIN doctors d ON d.id = a.doctor_id
    ${admin ? "" : "WHERE a.patient_id = ?"}
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
  `).all(...(admin ? [] : [req.user.id]));
  res.json({ appointments });
});

router.post("/", (req, res) => {
  const doctorId = Number(req.body.doctor_id);
  const date = String(req.body.appointment_date || "");
  const time = String(req.body.appointment_time || "");
  if (!Number.isInteger(doctorId) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return res.status(400).json({ message: "Choose a valid doctor, date and time." });
  }
  const doctor = db.prepare("SELECT id FROM doctors WHERE id=? AND is_active=1").get(doctorId);
  if (!doctor) return res.status(404).json({ message: "Doctor not found." });
  if (date < new Date().toISOString().slice(0, 10)) {
    return res.status(400).json({ message: "Appointments cannot be booked in the past." });
  }
  try {
    const result = db.prepare(
      "INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time) VALUES (?, ?, ?, ?)"
    ).run(req.user.id, doctorId, date, time);
    return res.status(201).json({ appointment: db.prepare("SELECT * FROM appointments WHERE id=?").get(result.lastInsertRowid) });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ message: "This doctor already has an appointment at that time." });
    }
    throw error;
  }
});

router.patch("/:id/status", requireAdmin, (req, res) => {
  const allowed = ["pending", "confirmed", "cancelled", "completed"];
  const status = String(req.body.status || "");
  if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid appointment status." });
  const result = db.prepare("UPDATE appointments SET status=? WHERE id=?").run(status, Number(req.params.id));
  if (!result.changes) return res.status(404).json({ message: "Appointment not found." });
  res.json({ message: "Appointment updated." });
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const result = req.user.role === "admin"
    ? db.prepare("DELETE FROM appointments WHERE id=?").run(id)
    : db.prepare("DELETE FROM appointments WHERE id=? AND patient_id=? AND status='pending'").run(id, req.user.id);
  if (!result.changes) return res.status(404).json({ message: "Appointment not found or cannot be cancelled." });
  res.json({ message: "Appointment cancelled." });
});

export default router;