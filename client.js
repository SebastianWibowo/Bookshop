// client.js
const axios = require('axios');

// base URL of the local server
const BASE = 'http://localhost:4000';

async function runAll() {
  try {
    console.log('=== Task 10: Get all books (async/await) ===');
    await getAllBooksAsync(); // Task 10 (async)

    console.log('\\n=== Task 2: Get book by ISBN (Promises) ===');
    await getByISBN_Promise('9780002'); // Task 11 (Promises)

    console.log('\\n=== Task 3: Get all books by Author (Promises) ===');
    await getByAuthor_Promise('B. Botanic'); // Task 12

    console.log('\\n=== Task 4: Get all books by Title (Promises) ===');
    await getByTitle_Promise('succulent'); // Task 13

    console.log('\\n=== Task 5: Get book reviews (initially empty) ===');
    await getReviews('9780002'); // Task 5

    console.log('\\n=== Task 6: Register new user ===');
    await registerUser('student1', 'password123'); // Task 6

    console.log('\\n=== Task 7: Login as registered user ===');
    const token = await loginUser('student1', 'password123'); // Task 7

    console.log('\\n=== Task 8: Add/Modify a book review (authenticated) ===');
    await addOrModifyReview('9780002', 'Great plant! Very hardy.', token);

    console.log('\\n=== Verify review was added (Task 5 again) ===');
    await getReviews('9780002');

    console.log('\\n=== Task 9: Delete the book review by this user ===');
    await deleteReview('9780002', token);

    console.log('\\n=== Verify review was deleted ===');
    await getReviews('9780002');

    console.log('\\nAll tasks completed. For submission, capture screenshots of each labeled section in your terminal.');
  } catch(err) {
    console.error('Client error:', err.message);
  }
}

// ---------- Implementations ----------

// Task 10: async/await to get all books
async function getAllBooksAsync() {
  try {
    const r = await axios.get(`${BASE}/books`);
    console.log('Books list:');
    r.data.forEach(b => {
      console.log(`${b.isbn} | ${b.title} | ${b.author} | $${b.price.toFixed(2)}`);
    });
    // For the assignment, you will screenshot this output as 1-getallbooks.png
  } catch (err) { console.error(err.response ? err.response.data : err.message); }
}

// Task 11: using Promises - get by ISBN
function getByISBN_Promise(isbn) {
  return axios.get(`${BASE}/books/isbn/${isbn}`)
    .then(r => {
      console.log('Book detail by ISBN:');
      console.log(r.data);
      // screenshot -> 2-gedetailsISBN.png
    })
    .catch(err => console.error(err.response ? err.response.data : err.message));
}

// Task 12: search by author (Promises)
function getByAuthor_Promise(author) {
  return axios.get(`${BASE}/books/author/${encodeURIComponent(author)}`)
    .then(r => {
      console.log(`Books by author "${author}":`);
      console.log(r.data);
      // screenshot -> 3-getbooksbyauthor.png
    })
    .catch(err => console.error(err.response ? err.response.data : err.message));
}

// Task 13: search by title (Promises)
function getByTitle_Promise(title) {
  return axios.get(`${BASE}/books/title/${encodeURIComponent(title)}`)
    .then(r => {
      console.log(`Books matching title "${title}":`);
      console.log(r.data);
      // screenshot -> 4-getbooksbytitle.png
    })
    .catch(err => console.error(err.response ? err.response.data : err.message));
}

// Task 5 (again): get reviews
function getReviews(isbn) {
  return axios.get(`${BASE}/books/${isbn}/reviews`)
    .then(r => {
      console.log(`Reviews for ${isbn}:`);
      console.log(r.data);
      // screenshot -> 5-getbookreview.png
    })
    .catch(err => console.error(err.response ? err.response.data : err.message));
}

// Task 6: register new user
function registerUser(username, password) {
  return axios.post(`${BASE}/register`, { username, password })
    .then(r => console.log('Register response:', r.data))
    .catch(err => console.error('Register error:', err.response ? err.response.data : err.message));
}

// Task 7: login
function loginUser(username, password) {
  return axios.post(`${BASE}/login`, { username, password })
    .then(r => {
      console.log('Login response:', r.data);
      // screenshot -> 7-login.png (capture the token output)
      return r.data.token;
    })
    .catch(err => { console.error('Login error:', err.response ? err.response.data : err.message); return null; });
}

// Task 8: add/modify review (auth)
function addOrModifyReview(isbn, reviewText, token) {
  return axios.post(`${BASE}/books/${isbn}/review`, { review: reviewText }, { headers: { Authorization: `Bearer ${token}` }})
    .then(r => {
      console.log('Add/Modify review response:', r.data);
      // screenshot -> 8-reviewadded.png
    })
    .catch(err => console.error('Review add error:', err.response ? err.response.data : err.message));
}

// Task 9: delete review (auth)
function deleteReview(isbn, token) {
  return axios.delete(`${BASE}/books/${isbn}/review`, { headers: { Authorization: `Bearer ${token}` }})
    .then(r => {
      console.log('Delete review response:', r.data);
      // screenshot -> 9-deletereview.png
    })
    .catch(err => console.error('Delete review error:', err.response ? err.response.data : err.message));
}

// When the script runs, perform the full flow
if (require.main === module) runAll();

module.exports = {
  getAllBooksAsync, getByISBN_Promise, getByAuthor_Promise, getByTitle_Promise
};
