import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/", (req, res) => {
  const notifications = db.prepare("SELECT * FROM notifications").all();
  res.json(notifications);
});

router.post("/:id/read", (req, res) => {
  db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

router.post("/read-all", (req, res) => {
  db.prepare("UPDATE notifications SET is_read = 1").run();
  res.json({ success: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM notifications WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

router.delete("/", (req, res) => {
  db.prepare("DELETE FROM notifications").run();
  res.json({ success: true });
});

export default router;
