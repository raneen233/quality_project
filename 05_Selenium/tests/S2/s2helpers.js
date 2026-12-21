// Helpers for S2 Selenium tests (Login and My Bookings). selenium-webdriver + Chrome, Node 18+.
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE_URL || "http://localhost:5173";
const API = process.env.API_URL || "http://localhost:5000";
const WAIT = 10000;
const PASSWORD = "Pass1234";
const ADMIN = { email: "admin@electrycle.com", password: "Admin@1234" };
const SHOTS = path.join(__dirname, "evidence", "screenshots");
const RUN = Date.now().toString(36);
let counter = 0;
const uniqueEmail = (tag) => `s2.sel.${tag}.${RUN}.${++counter}@test.com`;

function buildDriver() {
  const o = new chrome.Options();
  o.addArguments("--window-size=1400,900", "--no-sandbox", "--disable-dev-shm-usage");
  if (process.env.HEADLESS === "1") o.addArguments("--headless=new");
  if (process.env.CHROME_BIN) o.setChromeBinaryPath(process.env.CHROME_BIN);
  o.set("unhandledPromptBehavior", "ignore"); // we handle alerts ourselves
  const b = new Builder().forBrowser("chrome").setChromeOptions(o);
  if (process.env.CHROMEDRIVER_PATH)
    b.setChromeService(new chrome.ServiceBuilder(process.env.CHROMEDRIVER_PATH).addArguments("--disable-build-check"));
  return b.build();
}

// ---- API setup (not counted as S2 cases) ----
async function api(method, p, body) {
  const res = await fetch(API + p, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch (e) {}
  return { status: res.status, json, text };
}
async function registerUser(tag, email = uniqueEmail(tag)) {
  const r = await api("POST", "/api/users/register", { username: "S2 " + tag, email, password: PASSWORD, confirmPassword: PASSWORD });
  return { email, status: r.status };
}
async function createUser(tag, bookings = 0, serviceId) {
  const { email } = await registerUser(tag);
  const l = await api("POST", "/api/users/login", { email, password: PASSWORD });
  const u = { email, id: l.json.user.id, username: l.json.user.username, role: l.json.user.role, token: l.json.token, bookingIds: [] };
  for (let i = 0; i < bookings; i++) {
    const b = await api("POST", "/api/bookings", { userName: "S2 Tester", phone: "01012345678", serviceId, userId: u.id });
    u.bookingIds.push(b.json.booking._id);
  }
  return u;
}
async function firstService() {
  const r = await api("GET", "/api/services");
  if (!Array.isArray(r.json) || !r.json.length) throw new Error("setup: no services. Run: node seedServices.js");
  return r.json[0];
}

// ---- browser helpers (explicit waits only, no sleeps) ----
const store = (d, key) => d.executeScript("return localStorage.getItem(arguments[0])", key);
async function clearSession(d) {
  await d.get(BASE + "/login");
  await d.wait(until.elementLocated(By.css('input[type="email"]')), WAIT);
  await d.executeScript("localStorage.clear()");
}
async function openLogin(d) {
  await d.get(BASE + "/login");
  await d.wait(until.elementLocated(By.css('input[type="email"]')), WAIT);
}
async function submitLogin(d, email, password) {
  const e = await d.findElement(By.css('input[type="email"]'));
  const p = await d.findElement(By.css('input[type="password"]'));
  await e.clear(); await p.clear();
  if (email) await e.sendKeys(email);
  if (password) await p.sendKeys(password);
  await d.findElement(By.css("form button")).click();
}
async function acceptAlert(d) {
  await d.wait(until.alertIsPresent(), WAIT);
  const a = await d.switchTo().alert(); const text = await a.getText(); await a.accept(); return text;
}
// React StrictMode (npm run dev) runs the page effect twice, so the page can raise the same alert twice.
// Accept the first one (required) and then any further alert that follows. Returns the first text.
async function acceptAllAlerts(d) {
  const first = await acceptAlert(d);
  for (;;) {
    try { await d.wait(until.alertIsPresent(), 1500); } catch (e) { break; }
    await (await d.switchTo().alert()).accept();
  }
  return first;
}
async function expectLoginError(d, text) {
  const el = await d.wait(until.elementLocated(By.css("p.text-danger")), WAIT);
  await d.wait(until.elementTextIs(el, text), WAIT);
  return el;
}
async function seedSession(d, u) {
  await d.get(BASE + "/login");
  await d.wait(until.elementLocated(By.css('input[type="email"]')), WAIT);
  await d.executeScript((user, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("loggedInUser", JSON.stringify(user));
  }, { id: u.id, username: u.username, email: u.email, role: u.role }, u.token);
}
// The page renders "No bookings yet" before its fetch finishes, so wait for the response first.
async function waitBookingsLoaded(d) {
  await d.wait(() => d.executeScript(
    "return performance.getEntriesByType('resource').some(e => e.name.includes('/api/bookings/') && e.responseEnd > 0)"), WAIT);
}
async function openMyBookings(d, u) {
  await seedSession(d, u);
  await d.get(BASE + "/mybooking");
  await waitBookingsLoaded(d);
}
const cards = (d) => d.findElements(By.css(".card"));
async function waitCards(d, n) {
  await d.wait(async () => (await cards(d)).length === n, WAIT, `expected ${n} cards`);
}
const emptyMessage = By.xpath("//p[contains(normalize-space(.), 'No bookings yet')]");
async function waitEmptyMessage(d) { await d.wait(until.elementLocated(emptyMessage), WAIT); }
async function cancelFirst(d) { await (await d.findElements(By.css(".card .btn-danger")))[0].click(); }

// Evidence: one screenshot per case, named by case id
async function shot(d, name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const png = await d.takeScreenshot();
  fs.writeFileSync(path.join(SHOTS, name + ".png"), png, "base64");
}
// test wrapper: screenshot on pass and on failure
function runCase(getDriver, id, title, fn) {
  test(`${id} ${title}`, async () => {
    const d = getDriver();
    try { await fn(d); }
    catch (e) { try { await shot(d, id + "-FAIL"); } catch (_) {} throw e; }
    await shot(d, id + "-pass");
  });
}

module.exports = { By, until, BASE, API, WAIT, PASSWORD, ADMIN, buildDriver, api, registerUser, createUser, firstService,
  store, clearSession, openLogin, submitLogin, acceptAlert, acceptAllAlerts, expectLoginError, seedSession, openMyBookings, waitBookingsLoaded,
  cards, waitCards, emptyMessage, waitEmptyMessage, cancelFirst, runCase, uniqueEmail };
