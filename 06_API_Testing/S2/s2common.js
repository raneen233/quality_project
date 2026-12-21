// Helpers for S2 (Login and My Bookings). Node 18+ (global fetch).
const BASE = process.env.API_URL || "http://localhost:5000";
const RUN = Date.now().toString(36); // makes every run use new emails
const PASSWORD = "Pass1234";
const ADMIN = { email: "admin@electrycle.com", password: "Admin@1234" };
const NO_SUCH_ID = "64b000000000000000000000"; // valid ObjectId format, never stored

async function call(method, path, body) {
  const started = Date.now();
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const ms = Date.now() - started;
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (e) { /* e.g. Express HTML 404 page */ }
  return { status: res.status, json, text, ms, headers: res.headers };
}

let counter = 0;
const uniqueEmail = (tag) => `s2.${tag}.${RUN}.${++counter}@test.com`;

// Setup helpers (not counted as S2 cases)
async function registerUser(tag) {
  const email = uniqueEmail(tag);
  const r = await call("POST", "/api/users/register", {
    username: "S2 " + tag, email, password: PASSWORD, confirmPassword: PASSWORD,
  });
  if (r.status !== 201) throw new Error(`setup: register failed ${r.status} ${r.text}`);
  return email;
}
async function createUser(tag) {
  const email = await registerUser(tag);
  const r = await call("POST", "/api/users/login", { email, password: PASSWORD });
  if (r.status !== 200) throw new Error(`setup: login failed ${r.status} ${r.text}`);
  return { email, id: r.json.user.id, username: r.json.user.username, token: r.json.token };
}
async function firstServiceId() {
  const r = await call("GET", "/api/services");
  if (r.status !== 200 || !Array.isArray(r.json) || r.json.length === 0)
    throw new Error("setup: no services. Run: node seedServices.js");
  return r.json[0]._id;
}
async function createBooking(userId, serviceId) {
  const r = await call("POST", "/api/bookings", {
    userName: "S2 Tester", phone: "01012345678", serviceId, userId,
  });
  if (r.status !== 201) throw new Error(`setup: booking failed ${r.status} ${r.text}`);
  return r.json.booking._id;
}
const decodeJwt = (t) => JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString());

module.exports = { BASE, PASSWORD, ADMIN, NO_SUCH_ID, call, uniqueEmail, registerUser,
  createUser, firstServiceId, createBooking, decodeJwt };
