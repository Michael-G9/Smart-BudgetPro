import db from "../db.ts";
import { Server } from "socket.io";

const activeTimeouts = new Map<number, NodeJS.Timeout>();

export function initNotificationService(io: Server) {
  // Initial scheduling for all events
  const allEvents = db.prepare("SELECT * FROM calendar_events WHERE notification_enabled = 1").all() as any[];
  allEvents.forEach(event => scheduleNotification(event, io));
}

export function scheduleNotification(event: any, io: Server) {
  // Clear existing timeout if any
  if (activeTimeouts.has(event.id)) {
    clearTimeout(activeTimeouts.get(event.id)!);
    activeTimeouts.delete(event.id);
  }

  if (!event.notification_enabled) return;

  // Check if notification already exists
  const existing = db.prepare("SELECT 1 FROM notifications WHERE event_id = ?").get(event.id);
  if (existing) return;

  let triggerTime: Date;
  if (event.notification_utc) {
    triggerTime = new Date(event.notification_utc);
  } else {
    if (!event.date) return;
    const parts = event.date.split('-');
    if (parts.length !== 3) return;
    const [year, month, day] = parts.map(Number);
    const [notifHour, notifMin] = (event.notification_time || '09:00').split(':').map(Number);
    triggerTime = new Date(year, month - 1, day);
    triggerTime.setDate(triggerTime.getDate() - (event.notification_period || 0));
    triggerTime.setHours(notifHour, notifMin, 0, 0);
  }

  const now = new Date();
  const delay = triggerTime.getTime() - now.getTime();

  if (delay <= 0) {
    // If time passed but no notification exists, trigger immediately
    triggerNotification(event, io);
  } else {
    // Schedule for future
    const timeout = setTimeout(() => {
      triggerNotification(event, io);
      activeTimeouts.delete(event.id);
    }, delay);
    activeTimeouts.set(event.id, timeout);
  }
}

export function triggerNotification(event: any, io: Server) {
  const now = new Date();
  db.prepare("INSERT INTO notifications (title, message, date, event_id) VALUES (?, ?, ?, ?)")
    .run(
      `Напомняне: ${event.title}`,
      `Събитието "${event.title}" е планирано за ${event.date} в ${event.time || 'неизвестен час'}.`,
      now.toISOString(),
      event.id
    );
  
  console.log(`[Scheduler] Triggered notification for: ${event.title}`);
  io.emit("notification:new", {
    title: `Напомняне: ${event.title}`,
    message: `Събитието "${event.title}" е планирано за ${event.date}.`
  });
}

export function cancelNotification(eventId: number) {
  if (activeTimeouts.has(eventId)) {
    clearTimeout(activeTimeouts.get(eventId)!);
    activeTimeouts.delete(eventId);
  }
}
