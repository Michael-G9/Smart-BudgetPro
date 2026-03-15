import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/", (req, res) => {
  const recurring = db.prepare("SELECT * FROM recurring_payments").all();
  res.json(recurring);
});

router.post("/", (req, res) => {
  const { name, amount, date, frequency, category_id, account_id, is_trial, trial_end_date, next_date, last_paid_date } = req.body;
  const finalDate = date || new Date().toISOString();
  const result = db.prepare("INSERT INTO recurring_payments (name, amount, date, frequency, category_id, account_id, is_trial, trial_end_date, next_date, last_paid_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(name, amount, finalDate, frequency, category_id, account_id, is_trial ? 1 : 0, trial_end_date, next_date, last_paid_date);
  res.json({ id: result.lastInsertRowid });
});

router.put("/:id", (req, res) => {
  const { name, amount, date, frequency, category_id, account_id, is_trial, trial_end_date, next_date, last_paid_date } = req.body;
  const existing = db.prepare("SELECT date FROM recurring_payments WHERE id = ?").get(req.params.id) as any;
  const finalDate = date || (existing ? existing.date : new Date().toISOString());
  
  db.prepare("UPDATE recurring_payments SET name = ?, amount = ?, date = ?, frequency = ?, category_id = ?, account_id = ?, is_trial = ?, trial_end_date = ?, next_date = ?, last_paid_date = ? WHERE id = ?")
    .run(name, amount, finalDate, frequency, category_id, account_id, is_trial ? 1 : 0, trial_end_date, next_date, last_paid_date, req.params.id);
  res.json({ success: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM recurring_payments WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

router.post("/:id/pay", (req, res) => {
  db.transaction(() => {
    const sub = db.prepare("SELECT * FROM recurring_payments WHERE id = ?").get(req.params.id) as any;
    if (sub) {
      // Create transaction
      const date = new Date().toISOString();
      db.prepare("INSERT INTO transactions (amount, description, date, category_id, account_id, type) VALUES (?, ?, ?, ?, ?, 'expense')")
        .run(sub.amount, `Плащане за ${sub.name}`, date, sub.category_id, sub.account_id);
      
      // Update account balance
      db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(sub.amount, sub.account_id);
      
      // Update next date (very simple logic, just for demo)
      const next = new Date();
      if (sub.frequency === 'monthly') next.setMonth(next.getMonth() + 1);
      else if (sub.frequency === 'yearly') next.setFullYear(next.getFullYear() + 1);
      else if (sub.frequency === 'weekly') next.setDate(next.getDate() + 7);
      else next.setDate(next.getDate() + 1);
      
      db.prepare("UPDATE recurring_payments SET next_date = ?, last_paid_date = ? WHERE id = ?")
        .run(next.toISOString().split('T')[0], date.split('T')[0], sub.id);
    }
    res.json({ success: true });
  })();
});

export default router;
