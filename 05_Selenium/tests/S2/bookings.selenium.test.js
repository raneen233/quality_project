// S2 Module 2: My Bookings. Cases S2-SEL-11 to S2-SEL-20.
const h = require("./s2helpers");
const { By, until, WAIT, API } = h;

let driver, service;
const get = () => driver;
beforeAll(async () => { driver = await h.buildDriver(); service = await h.firstService(); });
afterAll(async () => { if (driver) await driver.quit(); });
beforeEach(async () => { await h.clearSession(driver); });
const user = (tag, n) => h.createUser(tag, n, service._id);
const apiList = async (u) => (await h.api("GET", `/api/bookings/${u.id}`)).json;

describe("S2 My Bookings (Selenium)", () => {
  h.runCase(get, "S2-SEL-11", "user with one booking sees one card titled with the service name", async (d) => {
    const u = await user("sel11", 1);
    await h.openMyBookings(d, u); await h.waitCards(d, 1);
    expect(await (await d.findElement(By.css(".card h5"))).getText()).toBe(service.name);
  });

  h.runCase(get, "S2-SEL-12", "user with no bookings sees the empty message", async (d) => {
    const u = await user("sel12", 0);
    await h.openMyBookings(d, u); await h.waitEmptyMessage(d);
    expect(await h.cards(d)).toHaveLength(0);
  });

  h.runCase(get, "S2-SEL-13", "number of cards equals the API count (2 bookings)", async (d) => {
    const u = await user("sel13", 2);
    await h.openMyBookings(d, u); await h.waitCards(d, 2);
    expect(await apiList(u)).toHaveLength(2);
  });

  h.runCase(get, "S2-SEL-14", "cancelling the only booking removes its card and the booking", async (d) => {
    const u = await user("sel14", 1);
    await h.openMyBookings(d, u); await h.waitCards(d, 1);
    await h.cancelFirst(d); await h.waitCards(d, 0);
    expect(await apiList(u)).toEqual([]);
  });

  h.runCase(get, "S2-SEL-15", "cancelling one of two bookings keeps the other", async (d) => {
    const u = await user("sel15", 2);
    await h.openMyBookings(d, u); await h.waitCards(d, 2);
    await h.cancelFirst(d); await h.waitCards(d, 1);
    const left = await apiList(u);
    expect(left).toHaveLength(1);
    expect(left[0]._id).toBe(u.bookingIds[1]);
  });

  h.runCase(get, "S2-SEL-16", "opening My Bookings without logging in shows the login alert", async (d) => {
    await d.get(h.BASE + "/mybooking");
    expect(await h.acceptAllAlerts(d)).toBe("Please login first ❌");
    expect(await h.cards(d)).toHaveLength(0);
  });

  h.runCase(get, "S2-SEL-17", "the list is still shown after a page reload", async (d) => {
    const u = await user("sel17", 1);
    await h.openMyBookings(d, u); await h.waitCards(d, 1);
    await d.navigate().refresh(); await h.waitBookingsLoaded(d); await h.waitCards(d, 1);
    expect(await (await d.findElement(By.css(".card h5"))).getText()).toBe(service.name);
  });

  h.runCase(get, "S2-SEL-18", "another user's booking is not shown", async (d) => {
    const other = await user("sel18-oth", 1);
    const u = await user("sel18", 0);
    expect(await apiList(other)).toHaveLength(1); // the other user really has data
    await h.openMyBookings(d, u); await h.waitEmptyMessage(d);
    expect(await h.cards(d)).toHaveLength(0);
  });

  h.runCase(get, "S2-SEL-19", "cancelling the last booking shows the empty message (1 to 0)", async (d) => {
    const u = await user("sel19", 1);
    await h.openMyBookings(d, u); await h.waitCards(d, 1);
    await h.cancelFirst(d);
    await h.waitEmptyMessage(d);
    expect(await h.cards(d)).toHaveLength(0);
  });

  h.runCase(get, "S2-SEL-20", "card shows status Pending and an enabled Cancel Booking button", async (d) => {
    const u = await user("sel20", 1);
    await h.openMyBookings(d, u); await h.waitCards(d, 1);
    expect(await (await d.findElement(By.css(".card .badge"))).getText()).toBe("Pending");
    const btn = await d.findElement(By.css(".card .btn-danger"));
    expect(await btn.getText()).toBe("Cancel Booking");
    expect(await btn.isEnabled()).toBe(true);
  });
});
