const {
  assert, By, until, FRONT_URL, TIMEOUT,
  waitVisible, typeInto, clickEl, acceptAlert, hasAlert, uniqueEmail,
  ensureUser, cleanupUsers, runTest, printSummary,
} = require('../../helpers');

const U30 = 'abcdefghijklmnopqrstuvwxyz1234';
const P20 = 'Abcdefg@1234567890xy';

const username = By.id('reg-username');
const email = By.id('reg-email');
const password = By.id('reg-password');
const confirm = By.id('reg-confirm');
const submit = By.id('reg-submit');
const errorText = By.id('reg-error');

async function fillAndSubmit(driver, overrides = {}) {
  const data = {
    username: 'testuser',
    email: uniqueEmail(),
    password: 'Test@1234',
    confirm: 'Test@1234',
    ...overrides,
  };
  await driver.get(`${FRONT_URL}/register`);
  await typeInto(driver, username, data.username);
  await typeInto(driver, email, data.email);
  await typeInto(driver, password, data.password);
  await typeInto(driver, confirm, data.confirm);
  await clickEl(driver, submit);
}

async function expectSuccess(driver, overrides) {
  await fillAndSubmit(driver, overrides);
  const alertText = await acceptAlert(driver);
  assert.ok(alertText.includes('Registration successful'));
  await driver.wait(until.urlContains('/login'), TIMEOUT);
}

async function expectError(driver, overrides, message) {
  await fillAndSubmit(driver, overrides);
  const element = await waitVisible(driver, errorText);
  await driver.wait(async () => (await element.getText()).length > 0, TIMEOUT);
  assert.ok((await element.getText()).includes(message));
  assert.ok((await driver.getCurrentUrl()).includes('/register'));
  assert.equal(await hasAlert(driver), false);
}

(async function registrationTests() {
  console.log('\n=== S1 REGISTRATION ===');

  // precondition for S1-SEL-12
  await ensureUser('s1user', 's1user@test.com', 'Test@1234');

  await runTest('S1-SEL-01', 'Valid registration shows alert and opens /login',
    driver => expectSuccess(driver));

  await runTest('S1-SEL-02', 'Username of 2 characters is rejected',
    driver => expectError(driver, { username: 'ab' }, 'Username must be 3-30 characters'));

  await runTest('S1-SEL-03', 'Username of 3 characters is accepted',
    driver => expectSuccess(driver, { username: 'abc' }));

  await runTest('S1-SEL-04', 'Username of 30 characters is accepted',
    driver => expectSuccess(driver, { username: U30 }));

  await runTest('S1-SEL-05', 'Username of 31 characters is rejected',
    driver => expectError(driver, { username: U30 + '5' }, 'Username must be 3-30 characters'));

  await runTest('S1-SEL-06', 'Password of 7 characters is rejected',
    driver => expectError(driver, { password: 'Test@12', confirm: 'Test@12' }, 'Password must be 8-20 characters'));

  await runTest('S1-SEL-07', 'Password of 8 characters is accepted',
    driver => expectSuccess(driver, { password: 'Test@123', confirm: 'Test@123' }));

  await runTest('S1-SEL-08', 'Password of 20 characters is accepted',
    driver => expectSuccess(driver, { password: P20, confirm: P20 }));

  await runTest('S1-SEL-09', 'Password of 21 characters is rejected',
    driver => expectError(driver, { password: P20 + 'z', confirm: P20 + 'z' }, 'Password must be 8-20 characters'));

  await runTest('S1-SEL-10', 'Email without @ is blocked by the browser', async driver => {
    await fillAndSubmit(driver, { email: 'abc.com' });
    const valid = await driver.executeScript(
      "return document.getElementById('reg-email').validity.valid;"
    );
    assert.equal(valid, false);
    assert.ok((await driver.getCurrentUrl()).includes('/register'));
    assert.equal((await driver.findElements(errorText)).length, 0);
    assert.equal(await hasAlert(driver), false);
  });

  await runTest('S1-SEL-11', 'Confirm password mismatch is rejected',
    driver => expectError(driver, { confirm: 'Test@12345' }, 'Passwords do not match'));

  await runTest('S1-SEL-12', 'Duplicate email is rejected',
    driver => expectError(driver, { username: 'dup', email: 's1user@test.com' }, 'Email already exists'));

  await cleanupUsers('s1_sel_');
  printSummary();
})();