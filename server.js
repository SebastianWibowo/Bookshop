// server.js
const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
app.use(bodyParser.json());

const SECRET = 'COURSE_SECRET_KEY';

// --- sample data ---
const BOOKS = [
  { isbn: '9780001', title: 'The Green Thumb', author: 'A. Gardener', price: 12.5 },
  { isbn: '9780002', title: 'Indoor Jungle', author: 'B. Botanic', price: 18.0 },
  { isbn: '9780003', title: 'Succulent Secrets', author: 'C. Thorn', price: 9.75 },
  { isbn: '9780004', title: 'Tropical Oasis', author: 'A. Gardener', price: 22.0 },
  { isbn: '9780005', title: 'Plant Parenthood', author: 'D. Roots', price: 15.0 },
  { isbn: '9780006', title: 'Air-Purifying Plants', author: 'B. Botanic', price: 20.0 }
];

// reviews: { isbn: [ {user, review, timestamp} ] }
const REVIEWS = {};

// users: { username: { password } }
const USERS = {};

function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'Missing token' });
  const token = header.split(' ')[1];
  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.user = decoded.username;
    next();
  });
}

// --- Routes ---

// Task 1: GET all books
app.get('/books', (req, res) => {
  res.json(BOOKS);
});

// Task 2: GET by ISBN
app.get('/books/isbn/:isbn', (req, res) => {
  const b = BOOKS.find(x => x.isbn === req.params.isbn);
  if (!b) return res.status(404).json({ error: 'Book not found' });
  res.json(b);
});

// Task 3: GET by Author
app.get('/books/author/:author', (req, res) => {
  const a = req.params.author;
  const found = BOOKS.filter(b => b.author.toLowerCase() === a.toLowerCase());
  res.json(found);
});

// Task 4: GET by Title (partial match)
app.get('/books/title/:title', (req, res) => {
  const t = req.params.title.toLowerCase();
  const found = BOOKS.filter(b => b.title.toLowerCase().includes(t));
  res.json(found);
});

// Task 5: GET book review(s)
app.get('/books/:isbn/reviews', (req, res) => {
  const isbn = req.params.isbn;
  res.json(REVIEWS[isbn] || []);
});

// Task 6: Register new user
app.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password required' });
  if (USERS[username]) return res.status(409).json({ error: 'User exists' });
  USERS[username] = { password };
  return res.json({ success: true, message: 'User registered' });
});

// Task 7: Login
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const u = USERS[username];
  if (!u || u.password !== password) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ username }, SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Task 8: Add/modify review (auth required)
app.post('/books/:isbn/review', authMiddleware, (req, res) => {
  const isbn = req.params.isbn;
  const { review } = req.body;
  if (!review) return res.status(400).json({ error: 'review required' });
  if (!REVIEWS[isbn]) REVIEWS[isbn] = [];
  // If user already posted, modify; else add
  const existing = REVIEWS[isbn].find(r => r.user === req.user);
  const ts = new Date().toISOString();
  if (existing) {
    existing.review = review;
    existing.timestamp = ts;
    return res.json({ success: true, message: 'Review updated', review: existing });
  } else {
    const newR = { user: req.user, review, timestamp: ts };
    REVIEWS[isbn].push(newR);
    return res.json({ success: true, message: 'Review added', review: newR });
  }
});

// Task 9: Delete review by this user (auth required)
app.delete('/books/:isbn/review', authMiddleware, (req, res) => {
  const isbn = req.params.isbn;
  if (!REVIEWS[isbn]) return res.status(404).json({ error: 'No reviews' });
  const index = REVIEWS[isbn].findIndex(r => r.user === req.user);
  if (index === -1) return res.status(404).json({ error: 'Review by user not found' });
  REVIEWS[isbn].splice(index, 1);
  return res.json({ success: true, message: 'Review deleted' });
});

// Server start
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Bookshop demo server running on http://localhost:${PORT}`);
});
