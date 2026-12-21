// S2 Module 1: Login. Cases S2-API-01 to S2-API-10.
const { PASSWORD, ADMIN, call, registerUser, decodeJwt } = require("./s2common");

let u1Email;
beforeAll(async () => { u1Email = await registerUser("u1"); });

describe("S2 Login API", () => {
  test("S2-API-01 valid credentials return 200 and a token", async () => {
    const r = await call("POST", "/api/users/login", { email: u1Email, password: PASSWORD });
    expect(r.status).toBe(200);
    expect(r.json.message).toBe("Login successful ✅");
    expect(typeof r.json.token).toBe("string");
    expect(r.json.token.length).toBeGreaterThan(0);
    expect(r.json.user.role).toBe("user");
  });

  test("S2-API-02 admin account returns role admin", async () => {
    const r = await call("POST", "/api/users/login", ADMIN);
    expect(r.status).toBe(200);
    expect(r.json.user.role).toBe("admin");
    expect(r.json.token).toBeTruthy();
  });

  test("S2-API-03 wrong password returns 400 (negative)", async () => {
    const r = await call("POST", "/api/users/login", { email: u1Email, password: "Wrong999" });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("Wrong password ❌");
    expect(r.json.token).toBeUndefined();
  });

  test("S2-API-04 unknown email returns 400 (negative)", async () => {
    const r = await call("POST", "/api/users/login", { email: "nobody.unknown@test.com", password: PASSWORD });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("User not found ❌");
  });

  test("S2-API-05 empty email returns 400 (negative, length 0)", async () => {
    const r = await call("POST", "/api/users/login", { email: "", password: PASSWORD });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("User not found ❌");
  });

  test("S2-API-06 empty password returns 400 (negative, length 0)", async () => {
    const r = await call("POST", "/api/users/login", { email: u1Email, password: "" });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("Wrong password ❌");
  });

  test("S2-API-07 email without @ returns 400 (negative)", async () => {
    const r = await call("POST", "/api/users/login", { email: "userexample.com", password: PASSWORD });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("User not found ❌");
  });

  // Expected to expose a defect: the controller calls bcrypt.compare(undefined, hash) and answers 500.
  test("S2-API-08 password field missing returns 400, not 500 (negative)", async () => {
    const r = await call("POST", "/api/users/login", { email: u1Email });
    expect(r.status).toBe(400);
  });

  test("S2-API-09 response has no password and the JWT carries the user id", async () => {
    const r = await call("POST", "/api/users/login", { email: u1Email, password: PASSWORD });
    expect(r.status).toBe(200);
    expect(Object.keys(r.json.user).sort()).toEqual(["email", "id", "role", "username"]);
    expect(JSON.stringify(r.json)).not.toMatch(/\$2[aby]\$/); // no bcrypt hash anywhere
    const p = decodeJwt(r.json.token);
    expect(p.id).toBe(r.json.user.id);
    expect(p.exp - p.iat).toBe(24 * 60 * 60);
  });

  test("S2-API-10 GET on the login route returns 404 (negative)", async () => {
    const r = await call("GET", "/api/users/login");
    expect(r.status).toBe(404);
  });
});
