// Owner: S1 | Module: Services Browse | GET /api/services
// Precondition: services are seeded (node seedServices.js).
const { get } = require('../common');

describe('S1 Services Browse API', () => {
  let res;
  let elapsed;

  beforeAll(async () => {
    const t0 = Date.now();
    res = await get('/api/services');
    elapsed = Date.now() - t0;
  });

  test('S1-API-11 GET /api/services returns 200 and a JSON array', () => {
    expect(res.status).toBe(200);
    expect(Array.isArray(res.json)).toBe(true);
    expect(res.json.length).toBeGreaterThanOrEqual(1);
  });

  test('S1-API-12 every service has _id, name, description and price', () => {
    for (const s of res.json) {
      expect(s).toEqual(expect.objectContaining({
        _id: expect.any(String),
        name: expect.any(String),
        description: expect.any(String),
        price: expect.any(Number),
      }));
    }
  });

  test('S1-API-13 every price is a number between 1 and 100000', () => {
    for (const s of res.json) {
      expect(s.price).toBeGreaterThanOrEqual(1);
      expect(s.price).toBeLessThanOrEqual(100000);
    }
  });

  test('S1-API-14 every service name is 3 to 50 characters', () => {
    for (const s of res.json) {
      expect(s.name.length).toBeGreaterThanOrEqual(3);
      expect(s.name.length).toBeLessThanOrEqual(50);
    }
  });

  test('S1-API-15 response Content-Type is application/json', () => {
    expect(res.headers.get('content-type')).toContain('application/json');
  });

  test('S1-API-16 service _id values are unique', () => {
    const ids = res.json.map((s) => s._id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('S1-API-17 response time is under 2000 ms', () => {
    expect(elapsed).toBeLessThan(2000);
  });

  test('S1-API-18 CORS header is present for the frontend', () => {
    expect(res.headers.get('access-control-allow-origin')).toBeTruthy();
  });

  test('S1-API-19 GET /api/services/123 returns 404 (negative)', async () => {
    const r = await get('/api/services/123');
    expect(r.status).toBe(404);
  });

  test('S1-API-20 GET /api/servicess (typo) returns 404 (negative)', async () => {
    const r = await get('/api/servicess');
    expect(r.status).toBe(404);
  });
});
