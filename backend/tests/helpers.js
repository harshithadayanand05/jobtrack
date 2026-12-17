const request = require('supertest');
const app = require('../app');

let counter = 0;

// Registers a user with a unique email and returns the token and user.
const createUser = async (label = 'user') => {
  counter += 1;
  const email = `${label}${counter}@test.com`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'Password123' });
  return { token: res.body.token, user: res.body.user, email };
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

const futureDate = (days) => new Date(Date.now() + days * 86400000).toISOString();

module.exports = { request, app, createUser, auth, futureDate };
