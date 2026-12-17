process.env.NODE_ENV = 'development';
process.env.AUTH_RATE_LIMIT_MAX = '3';
process.env.AUTH_RATE_LIMIT_WINDOW_MINUTES = '1';

const request = require('supertest');
const app = require('../app');

describe('Auth rate limiting', () => {
  it('returns 429 after exceeding max login attempts', async () => {
    const attempt = () =>
      request(app).post('/api/auth/login').send({ email: 'test@example.com', password: 'wrong' });

    await attempt().expect(401);
    await attempt().expect(401);
    await attempt().expect(401);

    const res = await attempt().expect(429);
    expect(res.body).toEqual({
      success: false,
      message: 'Too many attempts. Please try again in 15 minutes.',
    });
  });

  afterAll(() => {
    process.env.NODE_ENV = 'test';
  });
});