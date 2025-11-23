const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('Failed to open DB:', err);
    process.exit(1);
  }
});

db.run(
  `CREATE TABLE IF NOT EXISTS inputs (
     id INTEGER PRIMARY KEY,
     text TEXT NOT NULL
   )`,
  (err) => {
    if (err) console.error('Failed to create table:', err);
  }
);

app.post('/endpoint/', (req, res) => {
  const { firstParam } = req.body;

  if (typeof firstParam !== 'string' || firstParam.trim() === '') {
    return res.status(400).json({ error: 'firstParam must be a non-empty string' });
  }

  const stmt = db.prepare('INSERT INTO inputs (text) VALUES (?)');
  stmt.run(firstParam, function (err) {
    stmt.finalize();
    if (err) {
      console.error('Insert error:', err);
      return res.status(500).json({ error: 'DB insert failed' });
    }
    res.status(201).json({ id: this.lastID, text: firstParam });
  });
});

app.get('/', (req, res) => res.send('ok'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
