// S2 Module 1: Login. Cases S2-SEL-01 to S2-SEL-10.
const h = require("./s2helpers");
const { By, until, BASE, WAIT, PASSWORD, ADMIN } = h;

let driver, u1, minUser;
const get = () => driver;
beforeAll(async () => {
  driver = await h.buildDriver();
  u1 = await h.createUser("sel-u1");
  minUser = await h.registerUser("sel-min", "a@b.c"); // 400 on re-runs (already exists) is fine
});
afterAll(async () => { if (driver) await driver.quit(); });
beforeEach(async () => { await h.clearSession(driver); await h.openLogin(driver); });

describe("S2 Login (Selenium)", () => {
  h.runCase(get, "S2-SEL-01", "valid user logs in and lands on the home page", async (d) => {
    await h.submitLogin(d, u1.email, PASSWORD);
    expect(await h.acceptAlert(d)).toBe("Login successful ✅");
    await d.wait(until.urlIs(BASE + "/"), WAIT);
    expect(await h.store(d, "token")).toBeTruthy();
  });

  h.runCase(get, "S2-SEL-02", "admin logs in and is redirected to the dashboard", async (d) => {
    await h.submitLogin(d, ADMIN.email, ADMIN.password);
    await h.acceptAlert(d);
    await d.wait(until.urlMatches(/\/dashboard$/i), WAIT);
    expect(JSON.parse(await h.store(d, "loggedInUser")).role).toBe("admin");
  });

  h.runCase(get, "S2-SEL-03", "wrong password shows 'Wrong password ❌'", async (d) => {
    await h.submitLogin(d, u1.email, "Wrong999");
    await h.expectLoginError(d, "Wrong password ❌");
    expect(await d.getCurrentUrl()).toBe(BASE + "/login");
    expect(await h.store(d, "token")).toBeNull();
  });

  h.runCase(get, "S2-SEL-04", "unknown email shows 'User not found ❌'", async (d) => {
    await h.submitLogin(d, "nobody.unknown@test.com", PASSWORD);
    await h.expectLoginError(d, "User not found ❌");
    expect(await d.getCurrentUrl()).toBe(BASE + "/login");
  });

  h.runCase(get, "S2-SEL-05", "empty email (length 0) shows 'User not found ❌'", async (d) => {
    await h.submitLogin(d, "", PASSWORD);
    await h.expectLoginError(d, "User not found ❌");
    expect(await d.getCurrentUrl()).toBe(BASE + "/login");
  });

  h.runCase(get, "S2-SEL-06", "empty password (length 0) shows 'Wrong password ❌'", async (d) => {
    await h.submitLogin(d, u1.email, "");
    await h.expectLoginError(d, "Wrong password ❌");
    expect(await d.getCurrentUrl()).toBe(BASE + "/login");
  });

  h.runCase(get, "S2-SEL-07", "email without @ is blocked by the browser, no request is sent", async (d) => {
    await d.executeScript("window.__calls = 0; const f = window.fetch; window.fetch = (...a) => { window.__calls++; return f(...a); };");
    await h.submitLogin(d, "userexample.com", PASSWORD);
    const email = await d.findElement(By.css('input[type="email"]'));
    expect(await d.executeScript("return arguments[0].validity.valid", email)).toBe(false);
    expect(await d.executeScript("return arguments[0].validity.typeMismatch", email)).toBe(true);
    expect(await d.executeScript("return window.__calls")).toBe(0);
    expect(await d.getCurrentUrl()).toBe(BASE + "/login");
    expect(await d.findElements(By.css("p.text-danger"))).toHaveLength(0);
  });

  h.runCase(get, "S2-SEL-08", "email in upper case is not found (exact match)", async (d) => {
    await h.submitLogin(d, u1.email.toUpperCase(), PASSWORD);
    await h.expectLoginError(d, "User not found ❌");
    expect(await d.getCurrentUrl()).toBe(BASE + "/login");
  });

  h.runCase(get, "S2-SEL-09", "shortest well-formed email a@b.c can log in", async (d) => {
    await h.submitLogin(d, "a@b.c", PASSWORD);
    expect(await h.acceptAlert(d)).toBe("Login successful ✅");
    await d.wait(until.urlIs(BASE + "/"), WAIT);
  });

  h.runCase(get, "S2-SEL-10", "navbar greets the user and Logout clears the session", async (d) => {
    await h.submitLogin(d, u1.email, PASSWORD);
    await h.acceptAlert(d);
    await d.wait(until.urlIs(BASE + "/"), WAIT);
    const hi = await d.wait(until.elementLocated(By.css("nav#navbar span.fw-bold")), WAIT);
    await d.wait(until.elementTextIs(hi, "Hi, " + u1.username), WAIT);
    await d.findElement(By.xpath("//nav//button[normalize-space()='Logout']")).click();
    await d.wait(until.urlMatches(/\/login$/), WAIT);
    expect(await h.store(d, "loggedInUser")).toBeNull();
    expect(await h.store(d, "token")).toBeNull();
    await d.wait(until.elementLocated(By.css('input[type="email"]')), WAIT);
  });
});
