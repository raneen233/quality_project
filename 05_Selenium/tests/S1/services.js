const {
  assert, By, until, FRONT_URL, TIMEOUT,
  waitVisible, createService, deleteService, listServices, runTest, printSummary,
} = require('../../helpers');

const N50 = 'AbAb'.repeat(12) + 'Ab'; // 50 characters

const heading = By.css('[data-testid="services-heading"]');
const cards = By.css('[data-testid="service-card"]');

function cardByName(name) {
  return By.xpath(
    `//*[@data-testid="service-card"][.//*[@data-testid="service-name"][normalize-space()="${name}"]]`
  );
}

async function openHome(driver) {
  await driver.get(`${FRONT_URL}/`);
  await driver.wait(until.elementLocated(cards), TIMEOUT);
}

async function priceOf(card) {
  return (await card.findElement(By.css('[data-testid="service-price"]')).getText()).trim();
}

// create a service through the API, run the check, always delete it afterwards
async function withService(fields, check) {
  const created = await createService(fields);
  assert.ok(created && created._id, 'test service was not created');
  try {
    await check(created);
  } finally {
    await deleteService(created._id);
  }
}

(async function servicesTests() {
  console.log('\n=== S1 SERVICES CATALOG ===');

  await runTest('S1-SEL-13', 'Catalog heading and service cards are displayed', async driver => {
    await openHome(driver);
    const title = await waitVisible(driver, heading);
    assert.ok((await title.getText()).includes('Our Specialized E-Waste Services'));
    assert.ok((await driver.findElements(cards)).length >= 1);
  });

  await runTest('S1-SEL-14', 'Card count equals the services returned by the API', async driver => {
    const expected = (await listServices()).length;
    await openHome(driver);
    await driver.wait(async () => (await driver.findElements(cards)).length === expected, TIMEOUT);
    assert.equal((await driver.findElements(cards)).length, expected);
  });

  await runTest('S1-SEL-15', 'Card shows name, description and price in EGP', async driver => {
    const first = (await listServices())[0];
    await openHome(driver);
    const card = (await driver.findElements(cards))[0];
    assert.equal(await card.findElement(By.css('[data-testid="service-name"]')).getText(), first.name);
    assert.equal(await card.findElement(By.css('[data-testid="service-desc"]')).getText(), first.description);
    assert.ok((await priceOf(card)).endsWith(` ${first.price} EGP`));
  });

  await runTest('S1-SEL-16', 'Every card has an enabled Book Now button', async driver => {
    await openHome(driver);
    const all = await driver.findElements(cards);
    assert.ok(all.length >= 1);
    for (const card of all) {
      const button = await card.findElement(By.css('[data-testid="book-btn"]'));
      assert.equal((await button.getText()).trim(), 'Book Now');
      assert.equal(await button.isEnabled(), true);
    }
  });

  await runTest('S1-SEL-17', 'Book Now on the first card opens /book/<id>', async driver => {
    const first = (await listServices())[0];
    await openHome(driver);
    const card = (await driver.findElements(cards))[0];
    await card.findElement(By.css('[data-testid="book-btn"]')).click();
    await driver.wait(until.urlContains(`/book/${first._id}`), TIMEOUT);
  });

  await runTest('S1-SEL-18', 'Book Now on the last card opens /book/<id>', async driver => {
    const list = await listServices();
    const last = list[list.length - 1];
    await openHome(driver);
    await driver.wait(async () => (await driver.findElements(cards)).length === list.length, TIMEOUT);
    const all = await driver.findElements(cards);
    await all[all.length - 1].findElement(By.css('[data-testid="book-btn"]')).click();
    await driver.wait(until.urlContains(`/book/${last._id}`), TIMEOUT);
  });

  await runTest('S1-SEL-19', 'Price 1 (minimum) is displayed as 1 EGP', async driver => {
    await withService({ name: 'Min Price Svc', price: 1 }, async () => {
      await driver.get(`${FRONT_URL}/`);
      const card = await driver.wait(until.elementLocated(cardByName('Min Price Svc')), TIMEOUT);
      assert.ok((await priceOf(card)).endsWith(' 1 EGP'));
    });
  });

  await runTest('S1-SEL-20', 'Price 100000 (maximum) is displayed as 100000 EGP', async driver => {
    await withService({ name: 'Max Price Svc', price: 100000 }, async () => {
      await driver.get(`${FRONT_URL}/`);
      const card = await driver.wait(until.elementLocated(cardByName('Max Price Svc')), TIMEOUT);
      assert.ok((await priceOf(card)).endsWith(' 100000 EGP'));
    });
  });

  await runTest('S1-SEL-21', 'Name of 3 characters (minimum) is displayed', async driver => {
    await withService({ name: 'Fix', price: 50 }, async () => {
      await driver.get(`${FRONT_URL}/`);
      const card = await driver.wait(until.elementLocated(cardByName('Fix')), TIMEOUT);
      assert.equal(await card.findElement(By.css('[data-testid="service-name"]')).getText(), 'Fix');
    });
  });

  await runTest('S1-SEL-22', 'Name of 50 characters (maximum) is displayed in full', async driver => {
    await withService({ name: N50, price: 50 }, async () => {
      await driver.get(`${FRONT_URL}/`);
      const card = await driver.wait(until.elementLocated(cardByName(N50)), TIMEOUT);
      assert.equal(await card.findElement(By.css('[data-testid="service-name"]')).getText(), N50);
    });
  });

  printSummary();
})();