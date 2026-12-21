// Owner: S1 | Module: Registration | POST /api/users/register
// Rules from the backend: username 3-30 chars, valid email, password 8-20 chars, confirmPassword must match, email unique.
const { post, uniqueEmail } = require('../common');

const pw = (n) => ('Pass1!' + 'x'.repeat(n)).slice(0, n);
const un = (n) => ('u' + 'a'.repeat(n)).slice(0, n);

function register(over = {}) {
  const password = over.password !== undefined ? over.password : pw(10);
  return post('/api/users/register', {
    username: un(6),
    email: uniqueEmail('s1api'),
    password,
    confirmPassword: password,
    ...over,
  });
}

describe('S1 Registration API', () => {
  test('S1-API-01 valid registration returns 201 and no password in response', async () => {
    const email = uniqueEmail('s1api');
    const r = await register({ username: 'Rana01', email });
    expect(r.status).toBe(201);
    expect(r.json.message).toContain('User registered successfully');
    expect(r.json.user).toMatchObject({ username: 'Rana01', email, role: 'user' });
    expect(r.json.user.id).toBeTruthy();
    expect(JSON.stringify(r.json)).not.toMatch(/password/i);
  });

  test('S1-API-02 username of 2 chars (min-1) returns 400', async () => {
    const r = await register({ username: un(2) });
    expect(r.status).toBe(400);
    expect(r.json.message).toContain('Username must be 3-30 characters');
  });

  test('S1-API-03 username of 3 chars (at min) returns 201', async () => {
    const r = await register({ username: un(3) });
    expect(r.status).toBe(201);
    expect(r.json.user.username).toBe(un(3));
  });

  test('S1-API-04 username of 31 chars (max+1) returns 400', async () => {
    const r = await register({ username: un(31) });
    expect(r.status).toBe(400);
    expect(r.json.message).toContain('Username must be 3-30 characters');
  });

  test('S1-API-05 password of 7 chars (min-1) returns 400', async () => {
    const r = await register({ password: pw(7) });
    expect(r.status).toBe(400);
    expect(r.json.message).toContain('Password must be 8-20 characters');
  });

  test('S1-API-06 password of 8 chars (at min) returns 201', async () => {
    const r = await register({ password: pw(8) });
    expect(r.status).toBe(201);
  });

  test('S1-API-07 password of 21 chars (max+1) returns 400', async () => {
    const r = await register({ password: pw(21) });
    expect(r.status).toBe(400);
    expect(r.json.message).toContain('Password must be 8-20 characters');
  });

  test('S1-API-08 email without a domain dot returns 400', async () => {
    const r = await register({ email: 'abc@def' });
    expect(r.status).toBe(400);
    expect(r.json.message).toContain('Invalid email format');
  });

  test('S1-API-09 duplicate email returns 400', async () => {
    const email = uniqueEmail('s1api_dup');
    const first = await register({ email });
    expect(first.status).toBe(201);
    const second = await register({ email });
    expect(second.status).toBe(400);
    expect(second.json.message).toContain('Email already exists');
  });

  test('S1-API-10 confirmPassword different from password returns 400', async () => {
    const r = await register({ password: pw(10), confirmPassword: pw(10) + 'X' });
    expect(r.status).toBe(400);
    expect(r.json.message).toContain('Passwords do not match');
  });
});
