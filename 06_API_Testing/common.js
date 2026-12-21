// Shared helpers for all students (Node 18+ built-in fetch).
const BASE = process.env.API_BASE || 'http://localhost:5000';

let counter = 0;
function uniqueEmail(prefix) {
  counter += 1;
  return `${prefix}_${Date.now()}_${counter}@test.com`;
}

async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  const text = await res.text();
  try { json = JSON.parse(text); } catch (e) { /* non-JSON body (e.g. Express 404 page) */ }
  return { status: res.status, headers: res.headers, json, text };
}

module.exports = { BASE, uniqueEmail, get: (p) => call('GET', p), post: (p, b) => call('POST', p, b), put: (p, b) => call('PUT', p, b), del: (p) => call('DELETE', p) };
