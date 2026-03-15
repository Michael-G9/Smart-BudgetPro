import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Check if fintrack.db is a directory
if (fs.existsSync("fintrack.db") && fs.lstatSync("fintrack.db").isDirectory()) {
  console.error("ERROR: 'fintrack.db' is a directory, but it should be a file. Please remove the directory.");
  process.exit(1);
}

const db = new Database("fintrack.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT CHECK(type IN ('income', 'expense', 'both')) NOT NULL,
    color TEXT NOT NULL,
    icon TEXT NOT NULL,
    parent_id INTEGER,
    order_index INTEGER DEFAULT 0,
    FOREIGN KEY (parent_id) REFERENCES categories (id)
  );
`);

// Migration to remove UNIQUE constraint from categories.name if it exists
try {
  const schema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='categories'").get() as { sql: string };
  if (schema && schema.sql.toUpperCase().includes('UNIQUE')) {
    console.log("Migrating categories table to remove UNIQUE constraint...");
    db.transaction(() => {
      db.exec(`
        CREATE TABLE categories_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          type TEXT CHECK(type IN ('income', 'expense', 'both')) NOT NULL,
          color TEXT NOT NULL,
          icon TEXT NOT NULL,
          parent_id INTEGER,
          order_index INTEGER DEFAULT 0,
          FOREIGN KEY (parent_id) REFERENCES categories_new (id)
        );
      `);
      db.exec(`
        INSERT INTO categories_new (id, name, type, color, icon, parent_id, order_index)
        SELECT id, name, type, color, icon, parent_id, order_index FROM categories;
      `);
      db.exec("PRAGMA foreign_keys=OFF;");
      db.exec("DROP TABLE categories;");
      db.exec("ALTER TABLE categories_new RENAME TO categories;");
      db.exec("PRAGMA foreign_keys=ON;");
    })();
    console.log("Migration successful.");
  }
} catch (e) {
  console.error("Migration failed (might be normal if already migrated):", e);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    balance REAL DEFAULT 0,
    color TEXT NOT NULL,
    icon TEXT NOT NULL,
    currency TEXT DEFAULT '€',
    order_index INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    description TEXT NOT NULL,
    date TEXT NOT NULL,
    category_id INTEGER,
    account_id INTEGER,
    to_account_id INTEGER,
    type TEXT CHECK(type IN ('income', 'expense', 'transfer')) NOT NULL,
    is_archived INTEGER DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories (id),
    FOREIGN KEY (account_id) REFERENCES accounts (id),
    FOREIGN KEY (to_account_id) REFERENCES accounts (id)
  );

  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    period TEXT NOT NULL,
    percentage REAL DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories (id)
  );

  CREATE TABLE IF NOT EXISTS recurring_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT,
    frequency TEXT NOT NULL,
    category_id INTEGER,
    account_id INTEGER,
    is_trial INTEGER DEFAULT 0,
    trial_end_date TEXT,
    next_date TEXT,
    last_paid_date TEXT,
    FOREIGN KEY (category_id) REFERENCES categories (id),
    FOREIGN KEY (account_id) REFERENCES accounts (id)
  );

  CREATE TABLE IF NOT EXISTS calendar_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    date TEXT NOT NULL,
    time TEXT,
    notification_enabled INTEGER DEFAULT 0,
    notification_period INTEGER DEFAULT 0,
    notification_time TEXT DEFAULT '09:00',
    notification_utc TEXT
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    date TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    event_id INTEGER,
    FOREIGN KEY (event_id) REFERENCES calendar_events (id) ON DELETE CASCADE
  );
`);

// Migration to add 'transfer' to transactions.type check constraint
try {
  const schema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='transactions'").get() as { sql: string };
  if (schema && !schema.sql.includes("'transfer'")) {
    console.log("Migrating transactions table to allow 'transfer' type...");
    db.transaction(() => {
      db.exec(`
        CREATE TABLE transactions_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          amount REAL NOT NULL,
          description TEXT NOT NULL,
          date TEXT NOT NULL,
          category_id INTEGER,
          account_id INTEGER,
          to_account_id INTEGER,
          type TEXT CHECK(type IN ('income', 'expense', 'transfer')) NOT NULL,
          is_archived INTEGER DEFAULT 0,
          FOREIGN KEY (category_id) REFERENCES categories (id),
          FOREIGN KEY (account_id) REFERENCES accounts (id),
          FOREIGN KEY (to_account_id) REFERENCES accounts (id)
        );
      `);
      db.exec(`
        INSERT INTO transactions_new (id, amount, description, date, category_id, account_id, type, is_archived)
        SELECT id, amount, description, date, category_id, account_id, type, is_archived FROM transactions;
      `);
      db.exec("PRAGMA foreign_keys=OFF;");
      db.exec("DROP TABLE transactions;");
      db.exec("ALTER TABLE transactions_new RENAME TO transactions;");
      db.exec("PRAGMA foreign_keys=ON;");
    })();
    console.log("Transactions migration successful.");
  }
} catch (e) {
  console.error("Transactions migration failed:", e);
}

// Ensure columns exist for existing databases
try { db.exec("ALTER TABLE categories ADD COLUMN parent_id INTEGER"); } catch (e) {}
try { db.exec("ALTER TABLE categories ADD COLUMN order_index INTEGER DEFAULT 0"); } catch (e) {}
try { db.exec("ALTER TABLE accounts ADD COLUMN currency TEXT DEFAULT '€'"); } catch (e) {}
try { db.exec("ALTER TABLE accounts ADD COLUMN order_index INTEGER DEFAULT 0"); } catch (e) {}
try { db.exec("ALTER TABLE recurring_payments ADD COLUMN account_id INTEGER"); } catch (e) {}
try { db.exec("ALTER TABLE recurring_payments ADD COLUMN is_trial INTEGER DEFAULT 0"); } catch (e) {}
try { db.exec("ALTER TABLE recurring_payments ADD COLUMN trial_end_date TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE recurring_payments ADD COLUMN last_paid_date TEXT"); } catch (e) {}
try {
  const schema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='recurring_payments'").get() as { sql: string };
  if (schema && schema.sql.includes('date TEXT NOT NULL')) {
    console.log("Migrating recurring_payments table to make date nullable...");
    db.transaction(() => {
      db.exec(`
        CREATE TABLE recurring_payments_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          amount REAL NOT NULL,
          date TEXT,
          frequency TEXT NOT NULL,
          category_id INTEGER,
          account_id INTEGER,
          is_trial INTEGER DEFAULT 0,
          trial_end_date TEXT,
          next_date TEXT,
          last_paid_date TEXT,
          FOREIGN KEY (category_id) REFERENCES categories (id),
          FOREIGN KEY (account_id) REFERENCES accounts (id)
        );
      `);
      db.exec(`
        INSERT INTO recurring_payments_new (id, name, amount, date, frequency, category_id, account_id, is_trial, trial_end_date, next_date, last_paid_date)
        SELECT id, name, amount, date, frequency, category_id, account_id, is_trial, trial_end_date, next_date, last_paid_date FROM recurring_payments;
      `);
      db.exec("PRAGMA foreign_keys=OFF;");
      db.exec("DROP TABLE recurring_payments;");
      db.exec("ALTER TABLE recurring_payments_new RENAME TO recurring_payments;");
      db.exec("PRAGMA foreign_keys=ON;");
    })();
    console.log("Recurring payments migration successful.");
  }
} catch (e) {
  console.error("Recurring payments migration failed:", e);
}
try { db.exec("ALTER TABLE transactions ADD COLUMN to_account_id INTEGER"); } catch (e) {}
try { db.exec("ALTER TABLE budgets ADD COLUMN percentage REAL DEFAULT 0"); } catch (e) {}
try { db.exec("ALTER TABLE calendar_events ADD COLUMN description TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE calendar_events ADD COLUMN time TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE calendar_events ADD COLUMN notification_enabled INTEGER DEFAULT 0"); } catch (e) {}
try { db.exec("ALTER TABLE calendar_events ADD COLUMN notification_period INTEGER DEFAULT 0"); } catch (e) {}
try { db.exec("ALTER TABLE calendar_events ADD COLUMN notification_time TEXT DEFAULT '09:00'"); } catch (e) {}
try { db.exec("ALTER TABLE calendar_events ADD COLUMN notification_utc TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE notifications ADD COLUMN event_id INTEGER"); } catch (e) {}

// Seed categories if empty
const categoryCount = db.prepare("SELECT COUNT(*) as count FROM categories").get() as { count: number };
if (categoryCount.count === 0) {
  const seedCategories = [
    { id: 4, name: 'Основни разходи', type: 'expense', color: '#3b82f6', icon: '💸', parent_id: null, order_index: 0 },
    { id: 9, name: 'Храна', type: 'expense', color: '#4F75FF', icon: '🍽️', parent_id: 4, order_index: 0 },
    { id: 16, name: 'Супермаркет', type: 'expense', color: '#4F75FF', icon: '🛒', parent_id: 9, order_index: 0 },
    { id: 20, name: 'Ток', type: 'expense', color: '#4F75FF', icon: '⚡', parent_id: 10, order_index: 0 },
    { id: 25, name: 'Гориво', type: 'expense', color: '#4F75FF', icon: '⛽', parent_id: 11, order_index: 0 },
    { id: 32, name: 'Спешен фонд', type: 'expense', color: '#4F75FF', icon: '🆘', parent_id: 2, order_index: 0 },
    { id: 34, name: 'Акции', type: 'expense', color: '#3b82f6', icon: '📊', parent_id: 3, order_index: 0 },
    { id: 39, name: 'Забавления', type: 'expense', color: '#4F75FF', icon: '🎬', parent_id: 38, order_index: 0 },
    { id: 44, name: 'Заплата', type: 'income', color: '#4F75FF', icon: '💼', parent_id: 43, order_index: 0 },
    { id: 10, name: 'Битови сметки', type: 'expense', color: '#4F75FF', icon: '💡', parent_id: 4, order_index: 1 },
    { id: 17, name: 'Ресторанти', type: 'expense', color: '#4F75FF', icon: '🍜', parent_id: 9, order_index: 1 },
    { id: 21, name: 'Вода', type: 'expense', color: '#4F75FF', icon: '💧', parent_id: 10, order_index: 1 },
    { id: 26, name: 'Консумативи и аксесоари', type: 'expense', color: '#4F75FF', icon: '🔧', parent_id: 11, order_index: 1 },
    { id: 33, name: 'Цел', type: 'expense', color: '#4F75FF', icon: '🎯', parent_id: 2, order_index: 1 },
    { id: 35, name: 'Фондове', type: 'expense', color: '#4F75FF', icon: '💹', parent_id: 3, order_index: 1 },
    { id: 40, name: 'Хобита', type: 'expense', color: '#4F75FF', icon: '🎮', parent_id: 38, order_index: 1 },
    { id: 51, name: 'Аванс', type: 'income', color: '#10b981', icon: '💼', parent_id: 43, order_index: 1 },
    { id: 2, name: 'Спестявания', type: 'expense', color: '#3b82f6', icon: '⚖️', parent_id: null, order_index: 2 },
    { id: 11, name: 'Автомобил', type: 'expense', color: '#4F75FF', icon: '🚗', parent_id: 4, order_index: 2 },
    { id: 18, name: 'Кафе', type: 'expense', color: '#4F75FF', icon: '☕', parent_id: 9, order_index: 2 },
    { id: 22, name: 'Интернет', type: 'expense', color: '#4F75FF', icon: '🌐', parent_id: 10, order_index: 2 },
    { id: 27, name: 'Ремонти', type: 'expense', color: '#4F75FF', icon: '🛠️', parent_id: 11, order_index: 2 },
    { id: 36, name: 'Крипто', type: 'expense', color: '#4F75FF', icon: '🎟️', parent_id: 3, order_index: 2 },
    { id: 41, name: 'Подаръци', type: 'expense', color: '#4F75FF', icon: '🎁', parent_id: 38, order_index: 2 },
    { id: 45, name: 'Допълнителен доход', type: 'income', color: '#4F75FF', icon: '💻', parent_id: 43, order_index: 2 },
    { id: 3, name: 'Инвестиции', type: 'expense', color: '#3b82f6', icon: '📈', parent_id: null, order_index: 3 },
    { id: 12, name: 'Здраве', type: 'expense', color: '#4F75FF', icon: '💊', parent_id: 4, order_index: 3 },
    { id: 19, name: 'Доставка', type: 'expense', color: '#4F75FF', icon: '🛵', parent_id: 9, order_index: 3 },
    { id: 23, name: 'Телефон', type: 'expense', color: '#4F75FF', icon: '📱', parent_id: 10, order_index: 3 },
    { id: 28, name: 'Гражданска Застраховка', type: 'expense', color: '#4F75FF', icon: '🛡️', parent_id: 11, order_index: 3 },
    { id: 37, name: 'Имоти', type: 'expense', color: '#4F75FF', icon: '🏢', parent_id: 3, order_index: 3 },
    { id: 42, name: 'Екскурзии', type: 'expense', color: '#4F75FF', icon: '✈️', parent_id: 38, order_index: 3 },
    { id: 46, name: 'Бонус', type: 'income', color: '#4F75FF', icon: '🏆', parent_id: 43, order_index: 3 },
    { id: 13, name: 'Образование', type: 'expense', color: '#4F75FF', icon: '📚', parent_id: 4, order_index: 4 },
    { id: 24, name: 'Наем', type: 'expense', color: '#4F75FF', icon: '🏠', parent_id: 10, order_index: 4 },
    { id: 29, name: 'Винетка', type: 'expense', color: '#4F75FF', icon: '📦', parent_id: 11, order_index: 4 },
    { id: 38, name: 'Фонд Награди', type: 'expense', color: '#3b82f6', icon: '🏆', parent_id: null, order_index: 4 },
    { id: 48, name: 'Подарък', type: 'income', color: '#4F75FF', icon: '🎁', parent_id: 43, order_index: 4 },
    { id: 14, name: 'Облекло', type: 'expense', color: '#4F75FF', icon: '👗', parent_id: 4, order_index: 5 },
    { id: 30, name: 'Синя зона', type: 'expense', color: '#4F75FF', icon: '🅿️', parent_id: 11, order_index: 5 },
    { id: 43, name: 'Приходи', type: 'income', color: '#10b981', icon: '💰', parent_id: null, order_index: 5 },
    { id: 49, name: 'Дивиденти', type: 'income', color: '#4F75FF', icon: '💵', parent_id: 43, order_index: 5 },
    { id: 15, name: 'Други', type: 'expense', color: '#4F75FF', icon: '📈', parent_id: 4, order_index: 6 },
    { id: 31, name: 'Преглед', type: 'expense', color: '#4F75FF', icon: '📈', parent_id: 11, order_index: 6 },
    { id: 50, name: 'Продажба', type: 'income', color: '#4F75FF', icon: '💰', parent_id: 43, order_index: 6 },
    { id: 47, name: 'Наем', type: 'income', color: '#4F75FF', icon: '🏘️', parent_id: 43, order_index: 7 }
  ];

  db.pragma('foreign_keys = OFF');
  db.transaction(() => {
    const insertCategory = db.prepare("INSERT INTO categories (id, name, type, color, icon, parent_id, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)");
    seedCategories.forEach(cat => insertCategory.run(cat.id, cat.name, cat.type, cat.color, cat.icon, cat.parent_id, cat.order_index));
  })();
  db.pragma('foreign_keys = ON');
}

// Seed accounts if empty
const accountCount = db.prepare("SELECT COUNT(*) as count FROM accounts").get() as { count: number };
if (accountCount.count === 0) {
  const seedAccounts = [
    { id: 8, name: 'Пари в брой', type: 'cash', balance: 0, color: '#4F75FF', icon: 'cash', currency: '€', order_index: 0 },
    { id: 9, name: 'Revolut', type: 'card', balance: 0, color: '#4F75FF', icon: 'card', currency: '€', order_index: 1 },
    { id: 6, name: 'Банкова сметка', type: 'bank', balance: 0, color: '#4F75FF', icon: 'bank', currency: '€', order_index: 2 },
    { id: 7, name: 'Спестовна сметка', type: 'savings', balance: 0, color: '#4F75FF', icon: 'savings', currency: '€', order_index: 3 }
  ];

  const insertAccount = db.prepare("INSERT INTO accounts (id, name, type, balance, color, icon, currency, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  seedAccounts.forEach(acc => insertAccount.run(acc.id, acc.name, acc.type, acc.balance, acc.color, acc.icon, acc.currency, acc.order_index));
}

// Seed budgets if empty
const budgetCount = db.prepare("SELECT COUNT(*) as count FROM budgets").get() as { count: number };
if (budgetCount.count === 0) {
  const seedBudgets = [
    { id: 1, category_id: 4, amount: 0, period: 'monthly', percentage: 60 },
    { id: 2, category_id: 2, amount: 0, period: 'monthly', percentage: 10 },
    { id: 3, category_id: 38, amount: 0, period: 'monthly', percentage: 10 },
    { id: 5, category_id: 3, amount: 0, period: 'monthly', percentage: 20 }
  ];

  const insertBudget = db.prepare("INSERT INTO budgets (id, category_id, amount, period, percentage) VALUES (?, ?, ?, ?, ?)");
  seedBudgets.forEach(b => insertBudget.run(b.id, b.category_id, b.amount, b.period, b.percentage));
}

export default db;
