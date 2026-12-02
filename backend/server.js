import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { DatabaseSync } from 'node:sqlite';

const app = express();
const db = new DatabaseSync('C:\\Users\\ZS\\OneDrive\\Desktop\\pizza-house-stage1\\backend\\pizza_house.db');

app.use(cors());
app.use(express.json());

const hashPwd = (pwd) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pwd, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPwd = (pwd, stored) => {
  const [salt, key] = stored.split(':');
  const hash = crypto.scryptSync(pwd, salt, 64).toString('hex');
  return key === hash;
};

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone TEXT DEFAULT '+92 300 000 0000',
    address TEXT DEFAULT '12 Clifton Road, Sukkur',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS pizzas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cat TEXT NOT NULL,
    price REAL NOT NULL,
    img TEXT,
    description TEXT,
    rating TEXT DEFAULT '4.8'
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    customer TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    items_summary TEXT NOT NULL,
    items_json TEXT DEFAULT '[]',
    total REAL NOT NULL,
    status INTEGER DEFAULT 0,
    date_label TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const SEED_PIZZAS = [
  ['Margherita', 'Classic', 9, '/images/margherita-pizza.jpg', 'San Marzano tomato, fior di latte, basil and olive oil.', '4.5'],
  ['Pepperoni Feast', 'Classic', 11, '/images/pepperoni-pizza.jpg', 'Double pepperoni, mozzarella and a hot honey drizzle.', '4.6'],
  ['Smoky BBQ Chicken', 'Chicken', 12, '/images/bbq-chicken-pizza.jpg', 'Grilled chicken, BBQ glaze, red onion and coriander.', '4.7'],
  ['Buffalo Chicken', 'Chicken', 12, '/images/buffalo-chicken-pizza.jpg', 'Spiced chicken, buffalo sauce, mozzarella and ranch.', '4.8'],
  ['Quattro Formaggi', 'Cheese', 13, '/images/quattro-formaggi-pizza.jpg', 'Mozzarella, gorgonzola, parmesan and fontina.', '4.9'],
  ['Burrata Bianca', 'Cheese', 14, '/images/burrata-bianca-pizza.jpg', 'Garlic cream base, burrata, rocket and lemon zest.', '4.5'],
  ['Garden Veggie', 'Vegetarian', 10, '/images/garden-veggie-pizza.jpg', 'Peppers, olives, mushrooms, sweet corn and red onion.', '4.6'],
  ['Truffle Mushroom', 'Vegetarian', 14, '/images/truffle-mushroom-pizza.jpg', 'Wild mushrooms, truffle oil, thyme and mozzarella.', '4.7'],
  ['Chicken Tikka', 'Chicken', 13, '/images/chicken-tikka-pizza.jpg', 'Tikka-marinated chicken, mint yogurt and green chilli.', '4.8'],
  ['Four Cheese Melt', 'Cheese', 12, '/images/four-cheese-melt-pizza.jpg', 'Cheddar, mozzarella, provolone and a garlic crust.', '4.9'],
  ['Paneer Masala', 'Vegetarian', 11, '/images/paneer-masala-pizza.jpg', 'Spiced paneer, capsicum, onion and tangy masala sauce.', '4.5'],
  ['Pesto Primavera', 'Vegetarian', 12, '/images/pesto-primavera-pizza.jpg', 'Basil pesto, zucchini, cherry tomato and pine nuts.', '4.6']
];

if (db.prepare('SELECT COUNT(*) AS c FROM pizzas').get().c === 0) {
  const ins = db.prepare('INSERT INTO pizzas (name, cat, price, img, description, rating) VALUES (?, ?, ?, ?, ?, ?)');
  for (const row of SEED_PIZZAS) ins.run(...row);
}

if (db.prepare('SELECT COUNT(*) AS c FROM orders').get().c === 0) {
  const insOrder = db.prepare('INSERT INTO orders (order_code, customer, items_summary, total, status, date_label) VALUES (?, ?, ?, ?, ?, ?)');
  const seedOrders = [
    ['PH-1042', 'Ayesha K.', 'Margherita, Garlic Bread', 21.5, 4, '28 Nov 2026'],
    ['PH-1051', 'Hamza R.', 'Smoky BBQ Chicken x2', 31.2, 3, '30 Nov 2026'],
    ['PH-1057', 'Sana M.', 'Truffle Mushroom, Cola', 18.9, 2, '1 Dec 2026'],
    ['PH-1060', 'Bilal A.', 'Quattro Formaggi (L)', 23.4, 1, '2 Dec 2026'],
    ['PH-1063', 'Noor F.', 'Garden Veggie x3', 34.0, 0, '2 Dec 2026']
  ];
  for (const row of seedOrders) insOrder.run(...row);
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', db: 'sqlite-ready' }));
app.get('/api/pizzas', (req, res) => res.json(db.prepare('SELECT id, name, cat, price, img, description AS desc, rating FROM pizzas ORDER BY id ASC').all()));
app.post('/api/pizzas', (req, res) => {
  const { name, cat, price, img, desc } = req.body;
  const info = db.prepare('INSERT INTO pizzas (name, cat, price, img, description, rating) VALUES (?, ?, ?, ?, ?, ?)').run(name, cat || 'Classic', Number(price), img || '/images/margherita-pizza.jpg', desc || '', '4.8');
  res.status(201).json(db.prepare('SELECT id, name, cat, price, img, description AS desc, rating FROM pizzas WHERE id = ?').get(info.lastInsertRowid));
});
app.put('/api/pizzas/:id', (req, res) => {
  const { name, cat, price, img, desc } = req.body;
  db.prepare('UPDATE pizzas SET name=?, cat=?, price=?, img=?, description=? WHERE id=?').run(name, cat, Number(price), img, desc, req.params.id);
  res.json(db.prepare('SELECT id, name, cat, price, img, description AS desc, rating FROM pizzas WHERE id = ?').get(req.params.id));
});
app.delete('/api/pizzas/:id', (req, res) => { db.prepare('DELETE FROM pizzas WHERE id=?').run(req.params.id); res.json({ deleted: true }); });
app.get('/api/orders', (req, res) => res.json(db.prepare('SELECT order_code AS id, date_label AS date, items_summary AS items, total, status, customer, email, phone, address FROM orders ORDER BY id DESC').all()));
app.post('/api/orders', (req, res) => {
  const { customer, email, phone, address, items, total } = req.body;
  const code = 'PH-' + Math.floor(1065 + Math.random() * 8900);
  const dateLabel = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const summary = items.map(i => `${i.name} (${i.size}) x${i.qty}`).join(', ');
  db.prepare('INSERT INTO orders (order_code, customer, email, phone, address, items_summary, items_json, total, status, date_label) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)').run(code, customer || 'Guest Customer', email || '', phone || '', address || '', summary, JSON.stringify(items), Number(total), dateLabel);
  res.status(201).json(db.prepare('SELECT order_code AS id, date_label AS date, items_summary AS items, total, status, customer FROM orders WHERE order_code = ?').get(code));
});
app.patch('/api/orders/:code/status', (req, res) => { const { status } = req.body; db.prepare('UPDATE orders SET status=? WHERE order_code=?').run(Number(status), req.params.code); res.json({ id: req.params.code, status: Number(status) }); });
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password } = req.body;
    const cleanEmail = email.toLowerCase().trim();
    if (db.prepare('SELECT id FROM users WHERE email=?').get(cleanEmail)) return res.status(400).json({ error: 'Email already registered.' });
    const info = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)').run(name.trim(), cleanEmail, hashPwd(password));
    res.status(201).json(db.prepare('SELECT id, name, email, phone, address FROM users WHERE id=?').get(info.lastInsertRowid));
  } catch (err) { res.status(500).json({ error: err.message }); }
});
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(email.toLowerCase().trim());
  if (!user || !verifyPwd(password, user.password_hash)) return res.status(401).json({ error: 'Invalid email or password.' });
  const { id, name, phone, address } = user;
  res.json({ id, name, email: user.email, phone, address });
});
app.put('/api/users/:id', (req, res) => {
  const { name, email, phone, address } = req.body;
  db.prepare('UPDATE users SET name=?, email=?, phone=?, address=? WHERE id=?').run(name, email, phone, address, req.params.id);
  res.json(db.prepare('SELECT id, name, email, phone, address FROM users WHERE id=?').get(req.params.id));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT} (SQLite DB ready)`));