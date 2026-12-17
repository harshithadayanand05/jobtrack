const { request, app, createUser, auth } = require('./helpers');

describe('Authentication', () => {
  test('registers a user and returns a token without exposing the password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'asha@test.com', password: 'Password123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('asha@test.com');
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects a duplicate email with 409', async () => {
    const payload = { name: 'Asha', email: 'dup@test.com', password: 'Password123' };
    await request(app).post('/api/auth/register').send(payload);
    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/i);
  });

  test('rejects a weak password with validation details', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'weak@test.com', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(res.body.details.some((d) => d.field === 'password')).toBe(true);
  });

  test('rejects an invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'not-an-email', password: 'Password123' });

    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.field === 'email')).toBe(true);
  });

  test('logs in with correct credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'login@test.com', password: 'Password123' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'Password123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  test('returns the same generic error for a wrong password and an unknown email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'known@test.com', password: 'Password123' });

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'known@test.com', password: 'WrongPass123' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'Password123' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe('Invalid email or password');
    expect(unknownEmail.body.message).toBe('Invalid email or password');
  });

  test('returns the current user from /auth/me with a valid token', async () => {
    const { token, email } = await createUser('me');
    const res = await request(app).get('/api/auth/me').set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(email);
  });

  test('rejects /auth/me without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('rejects /auth/me with a malformed token', async () => {
    const res = await request(app).get('/api/auth/me').set(auth('not-a-real-token'));
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid or expired/i);
  });

  test('logout responds with success', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
  });
});
