// Shared helpers for S3 API tests (Node 18+, built-in fetch). No other dependencies.
const BASE = process.env.API_URL || 'http://localhost:5000';
const GHOST_ID = '64b000000000000000000000'; // valid ObjectId that does not exist

async function call(method, path, body, headers = {}) {
  const t0 = Date.now();
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, body: data, ms: Date.now() - t0, headers: res.headers };
}

const uniq = () => `${Date.now()}${Math.floor(Math.random() * 10000)}`;

// Setup helper (not a counted case): registers a fresh user with a unique email.
async function registerUser(tag, password = 'Pass1234') {
  const email = `s3.${tag}.${uniq()}@test.com`;
  const r = await call('POST', '/api/users/register', {
    username: `S3 ${tag}`, email, password, confirmPassword: password,
  });
  if (r.status !== 201) throw new Error(`setup: register failed ${r.status} ${JSON.stringify(r.body)}`);
  return { id: r.body.user.id, email, password };
}

const login = (email, password) => call('POST', '/api/users/login', { email, password });
const resetPassword = (email, newPassword) =>
  call('POST', '/api/users/reset-password', { email, newPassword });

async function firstServiceId() {
  const r = await call('GET', '/api/services');
  if (r.status !== 200 || !r.body.length) throw new Error('setup: run node seedServices.js first');
  return r.body[0]._id;
}

// Setup helper: creates a booking through the API. Booking creation itself is S5's module.
async function createBooking(user, serviceId, userName = 'S3 Tester', phone = '01012345678') {
  const r = await call('POST', '/api/bookings', { userName, phone, serviceId, userId: user.id });
  if (r.status !== 201) throw new Error(`setup: booking failed ${r.status} ${JSON.stringify(r.body)}`);
  return r.body.booking._id;
}

const getAllBookings = () => call('GET', '/api/bookings');

module.exports = { BASE, GHOST_ID, call, uniq, registerUser, login, resetPassword,
  firstServiceId, createBooking, getAllBookings };
