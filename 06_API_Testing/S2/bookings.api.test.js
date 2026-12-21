// S2 Module 2: My Bookings. Cases S2-API-11 to S2-API-20.
const { NO_SUCH_ID, call, createUser, firstServiceId, createBooking } = require("./s2common");

let serviceId, b0, b1, oth, b1BookingId, othBookingId;
beforeAll(async () => {
  serviceId = await firstServiceId();
  b0 = await createUser("b0");   // 0 bookings
  b1 = await createUser("b1");   // 1 booking
  oth = await createUser("oth"); // other user, 1 booking
  b1BookingId = await createBooking(b1.id, serviceId);
  othBookingId = await createBooking(oth.id, serviceId);
});

describe("S2 My Bookings API", () => {
  test("S2-API-11 user with one booking gets an array of length 1", async () => {
    const r = await call("GET", `/api/bookings/${b1.id}`);
    expect(r.status).toBe(200);
    expect(Array.isArray(r.json)).toBe(true);
    expect(r.json).toHaveLength(1);
    expect(r.json[0].userId).toBe(b1.id);
  });

  test("S2-API-12 user with no bookings gets an empty array", async () => {
    const r = await call("GET", `/api/bookings/${b0.id}`);
    expect(r.status).toBe(200);
    expect(r.json).toEqual([]);
  });

  test("S2-API-13 another user's booking is not returned", async () => {
    const r = await call("GET", `/api/bookings/${b0.id}`);
    expect(r.status).toBe(200);
    expect(r.json.some((b) => b._id === othBookingId || b.userId === oth.id)).toBe(false);
  });

  test("S2-API-14 service is populated with name and price, status Pending", async () => {
    const r = await call("GET", `/api/bookings/${b1.id}`);
    const item = r.json[0];
    expect(typeof item.serviceId).toBe("object");
    expect(item.serviceId._id).toBe(serviceId);
    expect(typeof item.serviceId.name).toBe("string");
    expect(typeof item.serviceId.price).toBe("number");
    expect(item.status).toBe("Pending");
  });

  test("S2-API-15 responds under 2000 ms with a JSON content type", async () => {
    const r = await call("GET", `/api/bookings/${b1.id}`);
    expect(r.status).toBe(200);
    expect(r.ms).toBeLessThan(2000);
    expect(r.headers.get("content-type")).toContain("application/json");
  });

  test("S2-API-16 DELETE removes the booking", async () => {
    const id = await createBooking(b0.id, serviceId); // own booking, so other cases keep their data
    const del = await call("DELETE", `/api/bookings/${id}`);
    expect(del.status).toBe(200);
    expect(del.json.message).toBe("Booking deleted successfully");
    const after = await call("GET", `/api/bookings/${b0.id}`);
    expect(after.json).toEqual([]);
  });

  test("S2-API-17 GET with an invalid user id returns 500 (negative)", async () => {
    const r = await call("GET", "/api/bookings/abc");
    expect(r.status).toBe(500);
    expect(r.json.message).toBe("Server error");
  });

  test("S2-API-18 DELETE with an invalid id returns 500 (negative)", async () => {
    const r = await call("DELETE", "/api/bookings/abc");
    expect(r.status).toBe(500);
    expect(r.json.message).toBe("Server error");
  });

  // Expected to expose a defect: the controller always answers 200 "deleted".
  test("S2-API-19 DELETE of a valid but non-existent id returns 404 (negative)", async () => {
    const r = await call("DELETE", `/api/bookings/${NO_SUCH_ID}`);
    expect(r.status).toBe(404);
  });

  test("S2-API-20 wrong path /api/booking/:id returns 404 (negative)", async () => {
    const r = await call("GET", `/api/booking/${b1.id}`);
    expect(r.status).toBe(404);
  });
});
