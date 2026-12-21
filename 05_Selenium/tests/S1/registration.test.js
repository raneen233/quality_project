// Owner: S1 | Module: Registration | page: /register
// Locators: #reg-username, #reg-email, #reg-password, #reg-confirm, #reg-submit, #reg-error (ids exist in Reg.jsx)
// Rules: username 3-30 chars, password 8-20 chars, confirm must match, email must be valid and unique.
const assert = require('assert');
const { By, until, WEB, WAIT, buildDriver, uniqueEmail, apiRegister, typeInto, waitVisible, dismissAlertIfAny, saveScreenshot } = require('../../helpers');

// expect: ['success'] | ['err', text] | ['native']   (email: 'unique' | 'dup' | literal)
const CASES = [
  {
    "id": "S1-SEL-01",
    "title": "Register with all fields valid",
    "username": "RanaS01",
    "email": "unique",
    "password": "Pass1!xxxx",
    "confirm": "Pass1!xxxx",
    "expect": [
      "success"
    ]
  },
  {
    "id": "S1-SEL-02",
    "title": "Username 4 chars (min+1) is accepted",
    "username": "saaa",
    "email": "unique",
    "password": "Pass1!xxxx",
    "confirm": "Pass1!xxxx",
    "expect": [
      "success"
    ]
  },
  {
    "id": "S1-SEL-03",
    "title": "Username 29 chars (max-1) is accepted",
    "username": "saaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "email": "unique",
    "password": "Pass1!xxxx",
    "confirm": "Pass1!xxxx",
    "expect": [
      "success"
    ]
  },
  {
    "id": "S1-SEL-04",
    "title": "Password 9 chars (min+1) is accepted",
    "username": "saaaaa",
    "email": "unique",
    "password": "Pass1!xxx",
    "confirm": "Pass1!xxx",
    "expect": [
      "success"
    ]
  },
  {
    "id": "S1-SEL-05",
    "title": "Password 19 chars (max-1) is accepted",
    "username": "saaaaa",
    "email": "unique",
    "password": "Pass1!xxxxxxxxxxxxx",
    "confirm": "Pass1!xxxxxxxxxxxxx",
    "expect": [
      "success"
    ]
  },
  {
    "id": "S1-SEL-06",
    "title": "Password 21 chars (max+1) is rejected",
    "username": "saaaaa",
    "email": "unique",
    "password": "Pass1!xxxxxxxxxxxxxxx",
    "confirm": "Pass1!xxxxxxxxxxxxxxx",
    "expect": [
      "err",
      "Password must be 8-20 characters"
    ]
  },
  {
    "id": "S1-SEL-07",
    "title": "Email without @ is blocked by browser validation",
    "username": "saaaaa",
    "email": "abc.com",
    "password": "Pass1!xxxx",
    "confirm": "Pass1!xxxx",
    "expect": [
      "native"
    ]
  },
  {
    "id": "S1-SEL-08",
    "title": "Empty form is rejected",
    "username": "",
    "email": "",
    "password": "",
    "confirm": "",
    "expect": [
      "err",
      "Username must be 3-30 characters"
    ]
  },
  {
    "id": "S1-SEL-09",
    "title": "Whitespace-only username is rejected",
    "username": "   ",
    "email": "unique",
    "password": "Pass1!xxxx",
    "confirm": "Pass1!xxxx",
    "expect": [
      "err",
      "Username must be 3-30 characters"
    ]
  },
  {
    "id": "S1-SEL-10",
    "title": "Confirm password different from password is rejected",
    "username": "saaaaa",
    "email": "unique",
    "password": "Pass1!xxxx",
    "confirm": "Pass1!xxxxX",
    "expect": [
      "err",
      "Passwords do not match"
    ]
  }
];

describe('S1 Registration (Selenium)', function () {
  let driver;
  before(async () => { driver = await buildDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () {
    if (this.currentTest.state === 'failed') await saveScreenshot(driver, this.currentTest.title.split(' ')[0]);
    await dismissAlertIfAny(driver);
  });

  for (const c of CASES) {
    it(`${c.id} ${c.title}`, async () => {
      let email = c.email;
      if (email === 'unique') email = uniqueEmail('s1sel');
      if (email === 'dup') { email = uniqueEmail('s1sel_dup'); assert.strictEqual(await apiRegister(email), 201); }

      await driver.get(`${WEB}/register`);
      await typeInto(driver, 'reg-username', c.username);
      await typeInto(driver, 'reg-email', email);
      await typeInto(driver, 'reg-password', c.password);
      await typeInto(driver, 'reg-confirm', c.confirm);
      await (await waitVisible(driver, By.id('reg-submit'))).click();

      if (c.expect[0] === 'success') {
        await driver.wait(until.alertIsPresent(), WAIT);
        const alert = await driver.switchTo().alert();
        assert.match(await alert.getText(), /Registration successful/);
        await alert.accept();
        await driver.wait(until.urlContains('/login'), WAIT);
      } else if (c.expect[0] === 'err') {
        const err = await waitVisible(driver, By.id('reg-error'));
        assert.ok((await err.getText()).includes(c.expect[1]), `expected error containing "${c.expect[1]}"`);
        assert.ok((await driver.getCurrentUrl()).endsWith('/register'), 'must stay on /register');
      } else {
        // type="email" makes the browser block the submit: field invalid, still on /register
        const valid = await driver.executeScript("return document.getElementById('reg-email').validity.valid");
        assert.strictEqual(valid, false);
        assert.ok((await driver.getCurrentUrl()).endsWith('/register'), 'must stay on /register');
      }
    });
  }
});
