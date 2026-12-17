const connectDB = require('../config/db');
const { request, app, createUser, auth } = require('./helpers');

describe('Unauthorized access', () => {
  const protectedRoutes = [
    ['get', '/api/auth/me'],
    ['get', '/api/applications'],
    ['post', '/api/applications'],
    ['get', '/api/interviews'],
    ['get', '/api/dashboard/stats'],
    ['put', '/api/users/me'],
  ];

  test.each(protectedRoutes)('%s %s rejects requests with no token', async (method, path) => {
    const res = await request(app)[method](path).send({});
    expect(res.status).toBe(401);
  });

  test('rejects a token signed with a different secret', async () => {
    const jwt = require('jsonwebtoken');
    const forged = jwt.sign({ id: '64b000000000000000000001' }, 'wrong-secret');
    const res = await request(app).get('/api/applications').set(auth(forged));
    expect(res.status).toBe(401);
  });

  test('rejects a valid token whose user no longer exists', async () => {
    const jwt = require('jsonwebtoken');
    const ghost = jwt.sign({ id: '64b000000000000000000001' }, process.env.JWT_SECRET);
    const res = await request(app).get('/api/applications').set(auth(ghost));
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/no longer exists/i);
  });
});

describe('Data protection', () => {
  test('password hash is never returned by profile endpoints', async () => {
    const { token } = await createUser('privacy');
    const res = await request(app).get('/api/auth/me').set(auth(token));
    expect(JSON.stringify(res.body)).not.toMatch(/"password"/);
    expect(res.body.user.password).toBeUndefined();
  });

  test('changing password requires the correct current password', async () => {
    const { token } = await createUser('pwchange');
    const res = await request(app)
      .put('/api/users/me/password')
      .set(auth(token))
      .send({ currentPassword: 'WrongOne123', newPassword: 'NewPassword456' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/current password is incorrect/i);
  });

  test('password change works and the new password can log in', async () => {
    const { token, email } = await createUser('pwok');
    const res = await request(app)
      .put('/api/users/me/password')
      .set(auth(token))
      .send({ currentPassword: 'Password123', newPassword: 'NewPassword456' });
    expect(res.status).toBe(200);

    const oldLogin = await request(app).post('/api/auth/login').send({ email, password: 'Password123' });
    const newLogin = await request(app).post('/api/auth/login').send({ email, password: 'NewPassword456' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });

  test('profile update cannot take another user\'s email', async () => {
    const first = await createUser('taken');
    const second = await createUser('changer');
    const res = await request(app)
      .put('/api/users/me')
      .set(auth(second.token))
      .send({ email: first.email });
    expect(res.status).toBe(409);
  });
});

describe('Request handling', () => {
  test('returns 404 for an unknown route', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken"');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Malformed JSON body');
  });

  test('health check responds', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Database connection failure', () => {
  test('connectDB rejects when MONGO_URI is missing', async () => {
    const original = process.env.MONGO_URI;
    delete process.env.MONGO_URI;
    try {
      await expect(connectDB()).rejects.toThrow('MONGO_URI is not set');
    } finally {
      process.env.MONGO_URI = original;
    }
  });
});
