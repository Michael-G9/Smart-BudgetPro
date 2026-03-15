import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

router.post("/clear-data", (req, res) => {
  try {
    db.transaction(() => {
      db.prepare("DELETE FROM transactions").run();
      db.prepare("DELETE FROM budgets").run();
      db.prepare("DELETE FROM recurring_payments").run();
      db.prepare("DELETE FROM calendar_events").run();
      db.prepare("DELETE FROM notifications").run();
      db.prepare("DELETE FROM accounts").run();
    })();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post("/import", (req, res) => {
  const data = req.body;
  db.transaction(() => {
    if (data.categories) {
      const insert = db.prepare("INSERT OR REPLACE INTO categories (id, name, type, color, icon, parent_id, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)");
      data.categories.forEach((c: any) => insert.run(c.id, c.name, c.type, c.color, c.icon, c.parent_id || null, c.order_index || 0));
    }
    if (data.accounts) {
      const insert = db.prepare("INSERT OR REPLACE INTO accounts (id, name, type, balance, color, icon, currency) VALUES (?, ?, ?, ?, ?, ?, ?)");
      data.accounts.forEach((a: any) => insert.run(a.id, a.name, a.type || 'cash', a.balance, a.color, a.icon, a.currency || '€'));
    }
    if (data.transactions) {
      const insert = db.prepare("INSERT OR REPLACE INTO transactions (id, amount, description, date, category_id, account_id, type, is_archived) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
      data.transactions.forEach((t: any) => insert.run(t.id, t.amount, t.description, t.date, t.category_id, t.account_id, t.type, t.is_archived));
    }
    if (data.budgets) {
      const insert = db.prepare("INSERT OR REPLACE INTO budgets (id, category_id, amount, period, percentage) VALUES (?, ?, ?, ?, ?)");
      data.budgets.forEach((b: any) => insert.run(b.id, b.category_id, b.amount, b.period, b.percentage || 0));
    }
    if (data.recurringPayments) {
      const insert = db.prepare("INSERT OR REPLACE INTO recurring_payments (id, name, amount, date, frequency, category_id, account_id, is_trial, trial_end_date, next_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
      data.recurringPayments.forEach((r: any) => insert.run(r.id, r.name, r.amount, r.date, r.frequency, r.category_id, r.account_id, r.is_trial || 0, r.trial_end_date, r.next_date));
    }
    if (data.calendarEvents) {
      const insert = db.prepare("INSERT OR REPLACE INTO calendar_events (id, title, description, date, time, notification_enabled, notification_period, notification_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
      data.calendarEvents.forEach((e: any) => insert.run(
        e.id, 
        e.title, 
        e.description || '', 
        e.date, 
        e.time || '12:00', 
        e.notification_enabled ? 1 : 0, 
        e.notification_period || 0, 
        e.notification_time || '09:00'
      ));
    }
  })();
  res.json({ success: true });
});

export default router;
