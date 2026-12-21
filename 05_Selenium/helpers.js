// Shared Selenium helpers (all students). Node 18+, selenium-webdriver, Chrome.
const fs = require('fs');
const path = require('path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const WEB = process.env.WEB_BASE || 'http://localhost:5173';
const API = process.env.API_BASE || 'http://localhost:5000';
const WAIT = 10000; // explicit-wait timeout (ms). No arbitrary sleeps anywhere.

async function buildDriver() {
  const opts = new chrome.Options();
  if (process.env.HEADLESS === '1') opts.addArguments('--headless=new');
  opts.addArguments('--window-size=1400,900', '--disable-gpu', '--no-sandbox');
  return new Builder().forBrowser('chrome').setChromeOptions(opts).build();
}

let counter = 0;
function uniqueEmail(prefix) {
  counter += 1;
  return `${prefix}_${Date.now()}_${counter}@test.com`;
}

async function apiRegister(email, password = 'Pass1!xxxx') {
  const res = await fetch(`${API}/api/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'seed_user', email, password, confirmPassword: password }),
  });
  return res.status;
}

async function getServices() {
  const res = await fetch(`${API}/api/services`);
  return res.json();
}

async function waitVisible(driver, locator, timeout = WAIT) {
  const el = await driver.wait(until.elementLocated(locator), timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  return el;
}

// Clear the field and type. Empty string = leave the field empty.
async function typeInto(driver, id, text) {
  const el = await waitVisible(driver, By.id(id));
  await el.clear();
  if (text !== '') await el.sendKeys(text);
}

// Close any alert left open by a failed test so the next test can start.
async function dismissAlertIfAny(driver) {
  try { const a = await driver.switchTo().alert(); await a.accept(); } catch (e) { /* no alert */ }
}

async function saveScreenshot(driver, name) {
  const dir = path.join(__dirname, 'screenshots');
  fs.mkdirSync(dir, { recursive: true });
  const png = await driver.takeScreenshot();
  fs.writeFileSync(path.join(dir, `${name.replace(/[^A-Za-z0-9_-]/g, '_')}.png`), png, 'base64');
}

module.exports = { By, until, WEB, API, WAIT, buildDriver, uniqueEmail, apiRegister, getServices, waitVisible, typeInto, dismissAlertIfAny, saveScreenshot };
