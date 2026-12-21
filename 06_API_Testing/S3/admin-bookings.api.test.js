// S3 Module 2: Admin manage bookings   GET /api/bookings, PUT /api/bookings/:id, DELETE /api/bookings/:id
// Cases S3-API-11 to S3-API-20. Negative tests: 16, 17, 18, 20.
// Distinct from S2: S2 tests GET /api/bookings/:userId (one user) and DELETE with a user's cancel,
// DELETE with bad / missing ids. S3 tests the ALL-bookings list, status update (PUT) and admin delete.
const { call, GHOST_ID, registerUser, firstServiceId, createBooking, getAllBookings } = require('./s3-common');

jest.setTimeout(20000);

describe('S3 Admin bookings API', () => {
  let A, B, svc, bkA1, bkB1, bkA2, bkB2;
  const find = (list, id) => list.find((b) => b._id === id);

  beforeAll(async () => {
    A = await registerUser('ua');
    B = await registerUser('ub');
    svc = await firstServiceId();
    bkA1 = await createBooking(A, svc, 'S3 Admin A1');
    bkB1 = await createBooking(B, svc, 'S3 Admin B1');
    bkA2 = await createBooking(A, svc, 'S3 Admin A2');
    bkB2 = await createBooking(B, svc, 'S3 Admin B2');
  });

  test('S3-API-11 GET /api/bookings returns an array with populated service and status Pending', async () => {
    const r = await getAllBookings();
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body)).toBe(true);
    const b = find(r.body, bkA1);
    expect(b).toBeDefined();
    expect(typeof b.serviceId.name).toBe('string');
    expect(typeof b.serviceId.price).toBe('number');
    expect(b.status).toBe('Pending');
    expect(b.userName).toBe('S3 Admin A1');
  });

  test('S3-API-12 the list contains the bookings of more than one user', async () => {
    const r = await getAllBookings();
    expect(r.status).toBe(200);
    expect(find(r.body, bkA1).userId).toBe(A.id);
    expect(find(r.body, bkB1).userId).toBe(B.id);
  });

  test('S3-API-13 PUT status "approved" returns the updated booking and keeps other fields', async () => {
    const r = await call('PUT', `/api/bookings/${bkA1}`, { status: 'approved' });
    expect(r.status).toBe(200);
    expect(r.body._id).toBe(bkA1);
    expect(r.body.status).toBe('approved');
    expect(r.body.userName).toBe('S3 Admin A1');
    expect(r.body.phone).toBe('01012345678');
  });

  test('S3-API-14 PUT status "completed" returns the updated booking', async () => {
    const r = await call('PUT', `/api/bookings/${bkB1}`, { status: 'completed' });
    expect(r.status).toBe(200);
    expect(r.body._id).toBe(bkB1);
    expect(r.body.status).toBe('completed');
  });

  test('S3-API-15 a status change is saved: the list shows it and other bookings are unchanged', async () => {
    const put = await call('PUT', `/api/bookings/${bkA2}`, { status: 'approved' });
    expect(put.status).toBe(200);
    const r = await getAllBookings();
    expect(find(r.body, bkA2).status).toBe('approved');
    expect(find(r.body, bkB2).status).toBe('Pending');
  });

  test('S3-API-16 PUT with an unsupported status value is rejected with 400 (negative)', async () => {
    const r = await call('PUT', `/api/bookings/${bkB2}`, { status: 'foo' });
    expect(r.status).toBe(400);            // expected: only known statuses are accepted
  });

  test('S3-API-17 PUT with an id that is not an ObjectId returns 500 (negative)', async () => {
    const r = await call('PUT', '/api/bookings/abc', { status: 'approved' });
    expect(r.status).toBe(500);
    expect(r.body.message).toBe('Server error');
  });

  test('S3-API-18 PUT with a valid but non-existent id returns 404 (negative)', async () => {
    const r = await call('PUT', `/api/bookings/${GHOST_ID}`, { status: 'approved' });
    expect(r.status).toBe(404);            // expected: nothing to update
  });

  test('S3-API-19 admin DELETE removes the booking from the all-bookings list and keeps the others', async () => {
    const del = await call('DELETE', `/api/bookings/${bkB2}`);
    expect(del.status).toBe(200);
    expect(del.body.message).toBe('Booking deleted successfully');
    const r = await getAllBookings();
    expect(find(r.body, bkB2)).toBeUndefined();
    expect(find(r.body, bkA2)).toBeDefined();
  });

  test('S3-API-20 GET /api/bookings without a token returns 401 (negative, authentication)', async () => {
    const r = await call('GET', '/api/bookings');   // no Authorization header
    expect(r.status).toBe(401);            // expected: the admin list is protected
  });
});
