import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";

// Import routes
import categoriesRouter from "./routes/categories.ts";
import transactionsRouter from "./routes/transactions.ts";
import accountsRouter from "./routes/accounts.ts";
import budgetsRouter from "./routes/budgets.ts";
import recurringRouter from "./routes/recurring.ts";
import notificationsRouter from "./routes/notifications.ts";
import calendarRouter from "./routes/calendar.ts";
import statsRouter from "./routes/stats.ts";
import systemRouter from "./routes/system.ts";
import transferRouter from "./routes/transfer.ts";

// Import services
import { initNotificationService } from "./services/notificationService.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer);

  app.use(express.json());

  // Initialize services
  initNotificationService(io);

  // API Routes
  app.use("/api", systemRouter); // health, clear-data, import
  app.use("/api/categories", categoriesRouter);
  app.use("/api/transactions", transactionsRouter);
  app.use("/api/accounts", accountsRouter);
  app.use("/api/budgets", budgetsRouter);
  app.use("/api/recurring", recurringRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/events", calendarRouter(io));
  app.use("/api/stats", statsRouter);
  app.use("/api/transfer", transferRouter);

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve from dist folder
    // Adjust path since we are now in /server/
    const distPath = path.join(__dirname, "..", "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = 3000;
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
