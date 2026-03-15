import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.post("/", (req, res) => {
  const { fromAccountId, toAccountId, amount, date, description } = req.body;
  db.transaction(() => {
    db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(amount, fromAccountId);
    db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(amount, toAccountId);
    db.prepare("INSERT INTO transactions (amount, description, date, type, account_id, to_account_id) VALUES (?, ?, ?, 'transfer', ?, ?)")
      .run(amount, description, date, fromAccountId, toAccountId);
  })();
  res.json({ success: true });
});

export default router;
