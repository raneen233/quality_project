// Owner: S1 | Module: Services Browse | Home page "/" (dynamic, from GET /api/services) and "/serv" (static page)
// Locators on Home: data-testid service-card / service-name / service-desc / service-price / book-btn
// Precondition: services are seeded (node seedServices.js).
const assert = require('assert');
const { By, until, WEB, WAIT, buildDriver, getServices, waitVisible, saveScreenshot } = require('../../helpers');

const CARD = By.css('[data-testid="service-card"]');
const cards = (d) => d.findElements(CARD);

async function openHomeAndWaitForCards(driver, expectedCount) {
  await driver.get(`${WEB}/`);
  await driver.wait(async () => (await cards(driver)).length === expectedCount, WAIT, `expected ${expectedCount} service cards`);
}

describe('S1 Services Browse (Selenium)', function () {
  let driver;
  let api;
  before(async () => { driver = await buildDriver(); api = await getServices(); assert.ok(api.length >= 1, 'seed services first'); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () { if (this.currentTest.state === 'failed') await saveScreenshot(driver, this.currentTest.title.split(' ')[0]); });

  it('S1-SEL-11 Home page shows one card per service returned by the API', async () => {
    await openHomeAndWaitForCards(driver, api.length);
    assert.strictEqual((await cards(driver)).length, api.length);
  });

  it('S1-SEL-12 Every service card shows a non-empty description', async () => {
    await openHomeAndWaitForCards(driver, api.length);
    const descs = await driver.findElements(By.css('[data-testid="service-desc"]'));
    assert.strictEqual(descs.length, api.length);
    for (const d of descs) assert.ok((await d.getText()).trim().length > 0, 'empty description');
  });

  it('S1-SEL-13 Every service price is shown as "<n> EGP" with n from 1 to 100000', async () => {
    await openHomeAndWaitForCards(driver, api.length);
    const prices = await driver.findElements(By.css('[data-testid="service-price"]'));
    assert.strictEqual(prices.length, api.length);
    for (const p of prices) {
      const m = (await p.getText()).match(/(\d+(?:\.\d+)?)\s*EGP/);
      assert.ok(m, 'price text must look like "<n> EGP"');
      const n = Number(m[1]);
      assert.ok(n >= 1 && n <= 100000, `price ${n} outside 1..100000`);
    }
  });

  it('S1-SEL-14 First card name equals first service name from the API', async () => {
    await openHomeAndWaitForCards(driver, api.length);
    const names = await driver.findElements(By.css('[data-testid="service-name"]'));
    assert.strictEqual((await names[0].getText()).trim(), api[0].name);
  });

  it('S1-SEL-15 Navbar "Services" link opens /serv', async () => {
    await driver.get(`${WEB}/`);
    await (await waitVisible(driver, By.css('a.nav-link[href="/serv"]'))).click();
    await driver.wait(until.urlContains('/serv'), WAIT);
    // The URL changes slightly before React renders the new page, so wait for the heading text itself.
    await driver.wait(async () => {
      try {
        const h1s = await driver.findElements(By.css('h1'));
        return h1s.length > 0 && (await h1s[0].getText()).trim().toLowerCase() === 'our recycling services';
      } catch (e) {
        if (e.name === 'StaleElementReferenceError') return false; // page re-rendered, retry
        throw e;
      }
    }, WAIT, 'h1 "Our Recycling Services" on /serv');
  });

  it('S1-SEL-16 /serv page shows 6 core service cards', async () => {
    await driver.get(`${WEB}/serv`);
    await waitVisible(driver, By.css('#services .service-grid'));
    assert.strictEqual((await driver.findElements(By.css('#services .service-grid .card'))).length, 6);
  });

  it('S1-SEL-17 /serv page shows the "Core Services" heading', async () => {
    await driver.get(`${WEB}/serv`);
    const h2 = await waitVisible(driver, By.css('#services h2'));
    assert.strictEqual((await h2.getText()).trim().toLowerCase(), 'core services');
  });

  it('S1-SEL-18 Home page shows the "How we work" section', async () => {
    await driver.get(`${WEB}/`);
    const h2 = await driver.wait(until.elementLocated(By.css('#services-process h2')), WAIT);
    await driver.executeScript('arguments[0].scrollIntoView({block: "center"})', h2);
    await driver.wait(until.elementIsVisible(h2), WAIT);
    assert.strictEqual((await h2.getText()).trim().toLowerCase(), 'how we work');
  });

  it('S1-SEL-19 Reloading Home keeps the same number of service cards', async () => {
    await openHomeAndWaitForCards(driver, api.length);
    const before = (await cards(driver)).length;
    await driver.navigate().refresh();
    await driver.wait(async () => (await cards(driver)).length === before, WAIT, 'cards after reload');
    assert.strictEqual((await cards(driver)).length, before);
  });

  it('S1-SEL-20 "Book Now" on the last card opens /book/<its id>', async () => {
    await openHomeAndWaitForCards(driver, api.length);
    const buttons = await driver.findElements(By.css('[data-testid="book-btn"]'));
    const last = buttons[buttons.length - 1];
    await driver.executeScript('arguments[0].scrollIntoView({block: "center"})', last);
    await driver.wait(until.elementIsVisible(last), WAIT);
    await last.click();
    await driver.wait(until.urlContains(`/book/${api[api.length - 1]._id}`), WAIT);
  });
});