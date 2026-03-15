import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/", (req, res) => {
  const accounts = db.prepare("SELECT * FROM accounts ORDER BY order_index ASC").all();
  res.json(accounts);
});

router.post("/", (req, res) => {
  const { name, type, balance, color, icon, currency } = req.body;
  const maxOrder = db.prepare("SELECT MAX(order_index) as maxOrder FROM accounts").get() as { maxOrder: number | null };
  const nextOrder = (maxOrder?.maxOrder ?? -1) + 1;
  const result = db.prepare("INSERT INTO accounts (name, type, balance, color, icon, currency, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(name, type || 'cash', balance || 0, color, icon, currency || '€', nextOrder);
  res.json({ id: result.lastInsertRowid });
});

router.put("/:id", (req, res) => {
  const { name, type, balance, color, icon, currency } = req.body;
  db.prepare("UPDATE accounts SET name = ?, type = ?, balance = ?, color = ?, icon = ?, currency = ? WHERE id = ?")
    .run(name, type || 'cash', balance, color, icon, currency || '€', req.params.id);
  res.json({ success: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM accounts WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

router.post("/reorder", (req, res) => {
  const { orders } = req.body; // Array of { id: number, order_index: number }
  const updateOrder = db.prepare("UPDATE accounts SET order_index = ? WHERE id = ?");
  const transaction = db.transaction((items) => {
    for (const item of items) {
      updateOrder.run(item.order_index, item.id);
    }
  });
  transaction(orders);
  res.json({ success: true });
});

export default router;
