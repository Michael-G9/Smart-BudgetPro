import { Router } from "express";
import db from "../db.ts";
import { scheduleNotification, cancelNotification } from "../services/notificationService.ts";

export default function calendarRouter(io: any) {
  const router = Router();

  router.get("/", (req, res) => {
    const events = db.prepare("SELECT * FROM calendar_events").all();
    res.json(events);
  });

  router.post("/", (req, res) => {
    const { title, description, date, time, notification_enabled, notification_period, notification_time, notification_utc } = req.body;
    const result = db.prepare("INSERT INTO calendar_events (title, description, date, time, notification_enabled, notification_period, notification_time, notification_utc) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(title, description, date, time, notification_enabled ? 1 : 0, notification_period ?? 0, notification_time || '09:00', notification_utc);
    
    const newId = result.lastInsertRowid as number;
    const event = db.prepare("SELECT * FROM calendar_events WHERE id = ?").get(newId);
    scheduleNotification(event, io);
    
    res.json({ id: newId });
  });

  router.put("/:id", (req, res) => {
    const { title, description, date, time, notification_enabled, notification_period, notification_time, notification_utc } = req.body;
    
    db.transaction(() => {
      db.prepare("DELETE FROM notifications WHERE event_id = ?").run(req.params.id);
      db.prepare("UPDATE calendar_events SET title = ?, description = ?, date = ?, time = ?, notification_enabled = ?, notification_period = ?, notification_time = ?, notification_utc = ? WHERE id = ?")
        .run(title, description, date, time, notification_enabled ? 1 : 0, notification_period ?? 0, notification_time || '09:00', notification_utc, req.params.id);
    })();
    
    const event = db.prepare("SELECT * FROM calendar_events WHERE id = ?").get(req.params.id);
    scheduleNotification(event, io);
    
    res.json({ success: true });
  });

  router.delete("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    cancelNotification(id);
    db.prepare("DELETE FROM calendar_events WHERE id = ?").run(id);
    res.json({ success: true });
  });

  return router;
}
