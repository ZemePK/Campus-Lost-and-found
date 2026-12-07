// server.js
// The whole API: 3 routes. Run with `npm start`.

const express = require('express');
const cors = require('cors');
const os = require('os');
const store = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Quick check that the server is alive: open http://localhost:3000 in a browser.
app.get('/', (req, res) => {
  res.json({ name: 'Campus Lost & Found API', status: 'ok' });
});

// 1) GET /items  ->  all items, newest first (optional: ?type=lost|found&q=keys)
app.get('/items', (req, res) => {
  res.json(store.listItems({ type: req.query.type, q: req.query.q }));
});

// 2) POST /items  ->  add a new item
app.post('/items', (req, res) => {
  const { error, item } = store.addItem(req.body);
  if (error) return res.status(400).json({ error });
  res.status(201).json(item);
});

// 3) PATCH /items/:id  ->  mark an item as claimed
app.patch('/items/:id', (req, res) => {
  const item = store.claimItem(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found.' });
  res.json(item);
});

// Anything else
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

// Bad JSON in a request body ends up here
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ error: 'Invalid request.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\nCampus Lost & Found API running`);
  console.log(`  Local:   http://localhost:${PORT}`);
  for (const nets of Object.values(os.networkInterfaces())) {
    for (const n of nets || []) {
      if (n.family === 'IPv4' && !n.internal) console.log(`  Network: http://${n.address}:${PORT}`);
    }
  }
  console.log('');
});
