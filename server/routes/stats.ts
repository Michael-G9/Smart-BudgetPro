import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/", (req, res) => {
  const stats = db.prepare(`
    SELECT 
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
    FROM transactions
  `).get() as { total_income: number, total_expense: number };
  
  const categorySpending = db.prepare(`
    SELECT c.name, SUM(t.amount) as value, c.color
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.type = 'expense'
    GROUP BY c.name
  `).all();

  res.json({
    summary: {
      income: stats.total_income || 0,
      expense: stats.total_expense || 0,
      balance: (stats.total_income || 0) - (stats.total_expense || 0)
    },
    categorySpending
  });
});

export default router;
