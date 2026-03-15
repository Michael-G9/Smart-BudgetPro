import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/", (req, res) => {
  const budgets = db.prepare("SELECT * FROM budgets").all();
  res.json(budgets);
});

router.post("/", (req, res) => {
  const { category_id, amount, period, percentage } = req.body;
  const result = db.prepare("INSERT INTO budgets (category_id, amount, period, percentage) VALUES (?, ?, ?, ?)")
    .run(category_id, amount, period, Number(percentage ?? 0));
  res.json({ id: result.lastInsertRowid });
});

router.put("/:id", (req, res) => {
  const { category_id, amount, period, percentage } = req.body;
  db.prepare("UPDATE budgets SET category_id = ?, amount = ?, period = ?, percentage = ? WHERE id = ?")
    .run(category_id, amount, period, Number(percentage ?? 0), req.params.id);
  res.json({ success: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM budgets WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
