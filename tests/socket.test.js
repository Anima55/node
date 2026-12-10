const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { once } = require('node:events');
const { io: connect } = require('socket.io-client');
const app = require('../src/app');
const prisma = require('../src/config/prisma');
const { initSocket } = require('../src/socket');
const { generateAccessToken } = require('../src/utils/jwt');

describe('Socket.io', () => {
  let httpServer, io, url;
  const clients = [];

  before(async () => {
    httpServer = createServer(app);
    io = initSocket(httpServer);
    app.set('io', io);
    httpServer.listen(0);
    await once(httpServer, 'listening');
    url = `http://localhost:${httpServer.address().port}`;
  });

  after(async () => {
    clients.forEach((c) => c.close());
    io.close();
    httpServer.close();
    await prisma.$disconnect();
  });

  test('підключення без токена → connect_error unauthorized', async () => {
    const client = connect(url, { auth: {}, reconnection: false });
    clients.push(client);
    const [error] = await once(client, 'connect_error');
    assert.equal(error.message, 'unauthorized');
  });

  test('підключення з валідним токеном', async () => {
    const token = generateAccessToken(1, 'USER', 'testuser');
    const client = connect(url, { auth: { token }, reconnection: false });
    clients.push(client);
    await once(client, 'connect');
    assert.equal(client.connected, true);
  });

  test('кімнати та персональні сповіщення', async () => {
    const t1 = generateAccessToken(101, 'USER', 'alice');
    const t2 = generateAccessToken(102, 'USER', 'bob');
    const alice = connect(url, { auth: { token: t1 }, reconnection: false });
    const bob = connect(url, { auth: { token: t2 }, reconnection: false });
    clients.push(alice, bob);
    await Promise.all([once(alice, 'connect'), once(bob, 'connect')]);

    // Приєднання до кімнати
    const joinAck = await alice.emitWithAck('room:join', 'post:999');
    assert.deepEqual(joinAck, { ok: true });

    // Подія в кімнату — отримує тільки alice
    let bobReceived = false;
    bob.on('post:999:event', () => (bobReceived = true));

    const aliceGot = once(alice, 'post:999:event');
    io.to('post:999').emit('post:999:event', { hello: 'alice' });
    const [payload] = await aliceGot;
    assert.deepEqual(payload, { hello: 'alice' });

    // Персональне сповіщення тільки для bob
    const bobGot = once(bob, 'notification');
    io.to('user:102').emit('notification', { text: 'hi bob' });
    assert.deepEqual((await bobGot)[0], { text: 'hi bob' });

    // bob не в кімнаті post:999 → нічого не отримав
    assert.equal(bobReceived, false);
  });

  test('онлайн-статус', async () => {
    const token = generateAccessToken(201, 'USER', 'charlie');
    const client = connect(url, { auth: { token }, reconnection: false });
    clients.push(client);
    await once(client, 'connect');

    const ack = await client.emitWithAck('users:online');
    assert.ok(Array.isArray(ack.userIds));
    assert.ok(ack.userIds.includes(201));
  });

  test('replay пропущених подій', async () => {
    // Створимо 3 події у БД
    const room = 'test:room:replay';
    await prisma.realtimeEvent.deleteMany({ where: { room } });
    for (let i = 0; i < 3; i++) {
      await prisma.realtimeEvent.create({
        data: { room, event: `evt:${i}`, payload: { i } },
      });
    }

    const token = generateAccessToken(301, 'USER', 'replayer');
    const client = connect(url, { auth: { token }, reconnection: false });
    clients.push(client);
    await once(client, 'connect');

    const ack = await client.emitWithAck('events:replay', { room, lastEventId: 0 });
    assert.equal(ack.ok, true);
    assert.equal(ack.events.length, 3);
    assert.equal(ack.events[0].event, 'evt:0');
  });

  test('rate limit на room:join', async () => {
    const token = generateAccessToken(401, 'USER', 'spammer');
    const client = connect(url, { auth: { token }, reconnection: false });
    clients.push(client);
    await once(client, 'connect');

    // Ліміт — 30 подій / 10с. Шлемо 35 разів поспіль.
    let rejected = 0;
    for (let i = 0; i < 35; i++) {
      const r = await client.emitWithAck('room:join', `room:${i}`);
      if (!r.ok && r.error === 'rate_limited') rejected++;
    }
    assert.ok(rejected >= 1, 'Очікуємо хоча б одне відхилення rate_limited');
  });
});