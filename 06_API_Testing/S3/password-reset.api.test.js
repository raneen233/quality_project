// S3 Module 1: Password reset   POST /api/users/reset-password
// Cases S3-API-01 to S3-API-10. Negative tests: 04, 05, 06, 09, 10.
const { call, registerUser, login, resetPassword } = require('./s3-common');

jest.setTimeout(20000);

describe('S3 Password reset API', () => {
  let u3;                      // user used by cases 01, 02, 03, 09
  const NEW_PASSWORD = 'NewPass123';

  beforeAll(async () => { u3 = await registerUser('u3'); });

  test('S3-API-01 reset with a registered email returns 200 and a safe body', async () => {
    const r = await resetPassword(u3.email, NEW_PASSWORD);
    expect(r.status).toBe(200);
    expect(r.body.message).toBe('Password reset successfully ✅');
    const text = JSON.stringify(r.body);
    expect(text).not.toContain(NEW_PASSWORD);
    expect(r.body.password).toBeUndefined();
    expect(r.body.token).toBeUndefined();
  });

  test('S3-API-02 login with the NEW password succeeds after the reset', async () => {
    const r = await login(u3.email, NEW_PASSWORD);
    expect(r.status).toBe(200);
    expect(r.body.message).toBe('Login successful ✅');
    expect(typeof r.body.token).toBe('string');
    expect(r.body.token.length).toBeGreaterThan(0);
  });

  test('S3-API-03 login with the OLD password fails after the reset', async () => {
    const r = await login(u3.email, u3.password);
    expect(r.status).toBe(400);
    expect(r.body.message).toBe('Wrong password ❌');
    expect(r.body.token).toBeUndefined();
  });

  test('S3-API-04 reset with an unregistered email returns 404 (negative)', async () => {
    const r = await resetPassword('nobody.unknown@test.com', NEW_PASSWORD);
    expect(r.status).toBe(404);
    expect(r.body.message).toBe('Email not found ❌');
  });

  test('S3-API-05 reset with an empty email returns 404 (negative)', async () => {
    const r = await resetPassword('', NEW_PASSWORD);
    expect(r.status).toBe(404);
    expect(r.body.message).toBe('Email not found ❌');
  });

  test('S3-API-06 reset with the newPassword field missing is a client error, not a 500 (negative)', async () => {
    const user = await registerUser('u6m');
    const r = await call('POST', '/api/users/reset-password', { email: user.email });
    expect(r.status).toBe(400);            // expected: a clear client error
    expect(typeof (r.body.message || r.body.error)).toBe('string');
    // the old password must still work: nothing was changed
    expect((await login(user.email, user.password)).status).toBe(200);
  });

  test('S3-API-07 boundary: new password of 5 characters (min - 1 of the page rule) is accepted by the API', async () => {
    const user = await registerUser('u5');
    const r = await resetPassword(user.email, 'abcde');
    expect(r.status).toBe(200);            // the API has no length rule; the page blocks < 6
    expect((await login(user.email, 'abcde')).status).toBe(200);
  });

  test('S3-API-08 boundary: new password of 6 characters (min of the page rule) is accepted', async () => {
    const user = await registerUser('u6');
    const r = await resetPassword(user.email, 'abcdef');
    expect(r.status).toBe(200);
    expect((await login(user.email, 'abcdef')).status).toBe(200);
  });

  test('S3-API-09 reset with the registered email in UPPER CASE returns 404 (negative)', async () => {
    const r = await resetPassword(u3.email.toUpperCase(), NEW_PASSWORD);
    expect(r.status).toBe(404);            // lookup is an exact match
    expect(r.body.message).toBe('Email not found ❌');
  });

  test('S3-API-10 GET on the reset route is not allowed and returns 404 (negative)', async () => {
    const r = await call('GET', '/api/users/reset-password');
    expect(r.status).toBe(404);
  });
});
