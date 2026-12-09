const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

const user = { email: 'test@example.com', username: 'testuser', password: 'testpassword123', fullName: 'Test User' };

describe('Auth API', () => {
  before(async () => {
    await prisma.user.deleteMany({ where: { email: user.email } });
  });

  after(async () => {
    await prisma.user.deleteMany({ where: { email: user.email } });
    await prisma.$disconnect();
  });

  test('реєструє нового користувача', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, user.email);
    assert.ok(res.body.tokens.accessToken);
    assert.equal(res.body.user.password, undefined);
  });

  test('409 при повторній реєстрації', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    assert.equal(res.status, 409);
  });

  test('422 при короткому паролі', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ ...user, email: 'test2@example.com', username: 'test2', password: 'short' });
    assert.equal(res.status, 422);
  });

  test('вхід з правильними даними', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    assert.equal(res.status, 200);
    assert.ok(res.body.tokens.accessToken);
    assert.ok(res.body.tokens.refreshToken);
  });

  test('401 при хибному паролі', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: user.email, password: 'wrong' });
    assert.equal(res.status, 401);
  });

  test('GET /me без токена → 401', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  test('GET /me з токеном → 200', async () => {
    const login = await request(app).post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    const res = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.tokens.accessToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, user.email);
  });

  test('refresh: ротація та відкликання старого токена', async () => {
    const login = await request(app).post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    const { refreshToken } = login.body.tokens;

    const first = await request(app).post('/api/auth/refresh').send({ refreshToken });
    assert.equal(first.status, 200);
    assert.notEqual(first.body.tokens.refreshToken, refreshToken);

    const reuse = await request(app).post('/api/auth/refresh').send({ refreshToken });
    assert.equal(reuse.status, 401);

    const afterReuse = await request(app).post('/api/auth/refresh')
      .send({ refreshToken: first.body.tokens.refreshToken });
    assert.equal(afterReuse.status, 401);
  });

  test('logout відкликає refresh токен', async () => {
    const login = await request(app).post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    const { refreshToken } = login.body.tokens;

    assert.equal((await request(app).post('/api/auth/logout').send({ refreshToken })).status, 204);
    assert.equal((await request(app).post('/api/auth/refresh').send({ refreshToken })).status, 401);
  });
});