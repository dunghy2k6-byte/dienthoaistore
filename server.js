const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g,'-')); }
});
const upload = multer({ storage });

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
const dbFile = path.join(dataDir, 'store.db');
const db = new sqlite3.Database(dbFile);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, title TEXT, desc TEXT, price INTEGER, img TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, name TEXT, address TEXT, phone TEXT, items TEXT, total INTEGER, created_at TEXT)`);

  const prodFile = path.join(dataDir, 'products.json');
  if (fs.existsSync(prodFile)) {
    const pjson = JSON.parse(fs.readFileSync(prodFile, 'utf8'));
    const ids = pjson.map(p => p.id);
    const stmt = db.prepare('INSERT OR REPLACE INTO products (id,title,desc,price,img) VALUES (?,?,?,?,?)');
    pjson.forEach(p => stmt.run(p.id, p.title, p.desc, p.price, p.img));
    stmt.finalize(err => {
      if (err) return console.error('Product sync error:', err);
      if (ids.length > 0) {
        const placeholders = ids.map(() => '?').join(',');
        db.run(`DELETE FROM products WHERE id NOT IN (${placeholders})`, ids, deleteErr => {
          if (deleteErr) return console.error('Product cleanup error:', deleteErr);
          console.log('Synced products.json with DB and removed stale products');
        });
      } else {
        db.run('DELETE FROM products', deleteErr => {
          if (deleteErr) return console.error('Product cleanup error:', deleteErr);
          console.log('Cleared all products because products.json is empty');
        });
      }
    });
  }
});

// API
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products', (err, rows) => { if (err) return res.status(500).json({ error: err.message }); res.json(rows); });
});

app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const url = '/uploads/' + req.file.filename;
  res.json({ url });
});

app.post('/api/products', (req, res) => {
  const { password, id, title, desc, price, img } = req.body;
  if (password !== ADMIN_PASS) return res.status(401).json({ error: 'unauthorized' });
  const stmt = db.prepare('INSERT OR REPLACE INTO products (id,title,desc,price,img) VALUES (?,?,?,?,?)');
  stmt.run(id, title, desc, price, img, function (err) { if (err) return res.status(500).json({ error: err.message }); res.json({ ok: true }); });
});

app.post('/api/orders', (req, res) => {
  const { name, address, phone, items, total } = req.body;
  const id = 'ord_' + Date.now();
  const created_at = new Date().toISOString();
  const stmt = db.prepare('INSERT INTO orders (id,name,address,phone,items,total,created_at) VALUES (?,?,?,?,?,?,?)');
  stmt.run(id, name, address, phone, JSON.stringify(items), total, created_at, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ok: true, id });
  });
});

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body; if (password === ADMIN_PASS) return res.json({ ok: true }); res.status(401).json({ error: 'unauthorized' });
});

app.get('/api/orders', (req, res) => {
  const pass = req.query.password || req.headers['x-admin-pass'];
  if (pass !== ADMIN_PASS) return res.status(401).json({ error: 'unauthorized' });
  db.all('SELECT * FROM orders ORDER BY created_at DESC', (err, rows) => { if (err) return res.status(500).json({ error: err.message }); res.json(rows); });
});

// start
const os = require('os');
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return 'localhost';
}
app.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIP();
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Access from other devices: http://${ip}:${PORT}`);
});
