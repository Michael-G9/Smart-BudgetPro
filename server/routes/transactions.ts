import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/", (req, res) => {
  const transactions = db.prepare(`
    SELECT t.*, 
           c.name as category_name, c.color as category_color, c.icon as category_icon,
           a1.name as account_name, a2.name as to_account_name
    FROM transactions t 
    LEFT JOIN categories c ON t.category_id = c.id 
    LEFT JOIN accounts a1 ON t.account_id = a1.id
    LEFT JOIN accounts a2 ON t.to_account_id = a2.id
    ORDER BY id DESC
  `).all();
  res.json(transactions);
});

router.post("/", (req, res) => {
  const { amount, description, date, category_id, account_id, type } = req.body;
  db.transaction(() => {
    const result = db.prepare(
      "INSERT INTO transactions (amount, description, date, category_id, account_id, type) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(amount, description, date, category_id, account_id, type);
    
    // Update account balance
    if (type === 'income') {
      db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(amount, account_id);
    } else {
      db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(amount, account_id);
    }
    
    res.json({ id: result.lastInsertRowid });
  })();
});

router.delete("/:id", (req, res) => {
  db.transaction(() => {
    const transaction = db.prepare("SELECT * FROM transactions WHERE id = ?").get(req.params.id) as any;
    if (transaction) {
      if (transaction.type === 'income') {
        db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(transaction.amount, transaction.account_id);
      } else if (transaction.type === 'expense') {
        db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(transaction.amount, transaction.account_id);
      } else if (transaction.type === 'transfer') {
        db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(transaction.amount, transaction.account_id);
        db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(transaction.amount, transaction.to_account_id);
      }
      db.prepare("DELETE FROM transactions WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  })();
});

router.post("/:id/archive", (req, res) => {
  db.prepare("UPDATE transactions SET is_archived = 1 WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

router.post("/:id/restore", (req, res) => {
  db.prepare("UPDATE transactions SET is_archived = 0 WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
