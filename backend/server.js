import express from "express";
import cors from "cors";
import crypto from "crypto";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { DatabaseSync } from "node:sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const bundledDbPath = path.join(__dirname, "pizza_house.db");
const dbPath = process.env.VERCEL ? "/tmp/pizza_house.db" : bundledDbPath;

if (process.env.VERCEL && !fs.existsSync(dbPath) && fs.existsSync(bundledDbPath)) {
  fs.copyFileSync(bundledDbPath, dbPath);
}

const db = new DatabaseSync(dbPath);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored) return false;
  if (!stored.includes(":")) return password === stored;
  const [salt, key] = stored.split(":");
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, "hex");
  return hashBuffer.length === keyBuffer.length && crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone TEXT DEFAULT '+92 300 000 0000',
    address TEXT DEFAULT '12 Clifton Road, Sukkur',
    role TEXT DEFAULT 'customer',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS pizzas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cat TEXT,
    price REAL NOT NULL,
    img TEXT,
    description TEXT,
    rating REAL DEFAULT 4.8
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    customer TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    items_summary TEXT NOT NULL,
    items_json TEXT,
    total REAL NOT NULL,
    status INTEGER DEFAULT 0,
    date_label TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

const userCols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
if (!userCols.includes("role")) {
  db.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'customer'");
  db.exec("UPDATE users SET role = 'admin' WHERE email LIKE '%admin%'");
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, db: dbPath });
});

app.get("/api/pizzas", (req, res) => {
  const rows = db.prepare("SELECT * FROM pizzas ORDER BY id ASC").all();
  res.json(rows);
});

app.post("/api/pizzas", (req, res) => {
  const { name, cat, category, price, img, image, description, rating } = req.body || {};
  if (!name || price == null) {
    return res.status(400).json({ error: "Name and price are required." });
  }
  const info = db
    .prepare("INSERT INTO pizzas (name, cat, price, img, description, rating) VALUES (?, ?, ?, ?, ?, ?)")
    .run(name, cat || category || "Signature", Number(price), img || image || "", description || "", Number(rating || 4.8));
  const created = db.prepare("SELECT * FROM pizzas WHERE id = ?").get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.put("/api/pizzas/:id", (req, res) => {
  const { name, cat, category, price, img, image, description, rating } = req.body || {};
  db.prepare(
    "UPDATE pizzas SET name = COALESCE(?, name), cat = COALESCE(?, cat), price = COALESCE(?, price), img = COALESCE(?, img), description = COALESCE(?, description), rating = COALESCE(?, rating) WHERE id = ?"
  ).run(
    name ?? null,
    (cat ?? category) ?? null,
    price != null ? Number(price) : null,
    (img ?? image) ?? null,
    description ?? null,
    rating != null ? Number(rating) : null,
    Number(req.params.id)
  );
  const updated = db.prepare("SELECT * FROM pizzas WHERE id = ?").get(Number(req.params.id));
  res.json(updated || { ok: true });
});

app.delete("/api/pizzas/:id", (req, res) => {
  db.prepare("DELETE FROM pizzas WHERE id = ?").run(Number(req.params.id));
  res.json({ ok: true });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, phone, address } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }
  try {
    const cleanEmail = email.trim().toLowerCase();
    const hashed = hashPassword(password);
    const info = db
      .prepare("INSERT INTO users (name, email, password_hash, phone, address, role) VALUES (?, ?, ?, ?, ?, 'customer')")
      .run(name.trim(), cleanEmail, hashed, phone || "+92 300 000 0000", address || "12 Clifton Road, Sukkur");
    const created = db
      .prepare("SELECT id, name, email, phone, address, COALESCE(role, 'customer') AS role FROM users WHERE id = ?")
      .get(Number(info.lastInsertRowid));
    res.status(201).json(created);
  } catch (err) {
    res.status(409).json({ error: "Email already registered." });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const row = db
    .prepare("SELECT id, name, email, password_hash, phone, address, COALESCE(role, 'customer') AS role FROM users WHERE email = ?")
    .get(email.trim().toLowerCase());
  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  const { password_hash, ...user } = row;
  res.json(user);
});

app.put("/api/users/:id", (req, res) => {
  const { name, email, phone, address } = req.body || {};
  db.prepare(
    "UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email), phone = COALESCE(?, phone), address = COALESCE(?, address) WHERE id = ?"
  ).run(
    name ?? null,
    email ? email.trim().toLowerCase() : null,
    phone ?? null,
    address ?? null,
    Number(req.params.id)
  );
  const updated = db
    .prepare("SELECT id, name, email, phone, address, COALESCE(role, 'customer') AS role FROM users WHERE id = ?")
    .get(Number(req.params.id));
  res.json(updated || { ok: true });
});

app.get("/api/orders", (req, res) => {
  const rows = db
    .prepare("SELECT id, order_code, customer, email, phone, address, items_summary, items_json, total, status, date_label, created_at FROM orders ORDER BY id DESC")
    .all();
  res.json(
    rows.map((r) => ({
      id: r.order_code,
      dbId: r.id,
      customer: r.customer,
      email: r.email,
      phone: r.phone,
      address: r.address,
      items: r.items_summary,
      total: r.total,
      status: r.status,
      date: r.date_label || r.created_at,
    }))
  );
});

app.post("/api/orders", (req, res) => {
  const { customer, email, phone, address, items, total } = req.body || {};
  if (!customer || !items || total == null) {
    return res.status(400).json({ error: "Customer, items, and total are required." });
  }
  const orderCode = "PH-" + Math.floor(1000 + Math.random() * 9000);
  const itemsSummary = Array.isArray(items)
    ? items.map((i) => `${i.name} (${i.size || "M"}) x${i.qty || 1}`).join(", ")
    : String(items);
  const itemsJson = Array.isArray(items) ? JSON.stringify(items) : "[]";
  const dateLabel = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  db.prepare(
    "INSERT INTO orders (order_code, customer, email, phone, address, items_summary, items_json, total, status, date_label) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)"
  ).run(orderCode, customer, email || null, phone || null, address || null, itemsSummary, itemsJson, Number(total), dateLabel);

  const created = db
    .prepare("SELECT id, order_code, customer, email, items_summary, total, status, date_label, created_at FROM orders WHERE order_code = ?")
    .get(orderCode);

  res.status(201).json({
    id: created.order_code,
    date: created.date_label || created.created_at,
    items: created.items_summary,
    total: created.total,
    status: created.status,
    customer: created.customer,
  });
});

app.patch("/api/orders/:code/status", (req, res) => {
  const { code } = req.params;
  const { status } = req.body || {};
  db.prepare("UPDATE orders SET status = ? WHERE order_code = ?").run(Number(status), code);
  res.json({ ok: true, id: code, status: Number(status) });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
