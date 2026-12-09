const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

const fileUser = { email: 'files@example.com', username: 'fileuser', password: 'testpassword123' };
const png = Buffer.from('89504e470d0a1a0a', 'hex');

describe('Files API', () => {
  let token;

  before(async () => {
    await prisma.user.deleteMany({ where: { email: fileUser.email } });
    const res = await request(app).post('/api/auth/register').send(fileUser);
    token = res.body.tokens.accessToken;
  });

  after(async () => {
    await prisma.user.deleteMany({ where: { email: fileUser.email } });
    await prisma.$disconnect();
  });

  test('без токена 401', async () => {
    assert.equal((await request(app).post('/api/files/upload')).status, 401);
  });

  test('завантажує PNG, відхиляє .exe та завеликий', async () => {
    const auth = { Authorization: `Bearer ${token}` };

    const ok = await request(app).post('/api/files/upload')
      .set(auth)
      .attach('file', png, { filename: 'a.png', contentType: 'image/png' });
    assert.equal(ok.status, 201);

    const bad = await request(app).post('/api/files/upload')
      .set(auth)
      .attach('file', png, { filename: 'a.exe', contentType: 'application/x-msdownload' });
    assert.equal(bad.status, 400);

    const big = await request(app).post('/api/files/upload')
      .set(auth)
      .attach('file', Buffer.alloc(5 * 1024 * 1024 + 1), { filename: 'b.png', contentType: 'image/png' });
    assert.equal(big.status, 400);
    assert.equal(big.body.message, 'Файл занадто великий');

    assert.equal((await request(app).get(`/api/files/${ok.body.file.id}`)).status, 200);
    assert.equal((await request(app).delete(`/api/files/${ok.body.file.id}`).set(auth)).status, 200);
  });
});