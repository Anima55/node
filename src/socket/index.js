const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/jwt');

// userId -> кількість активних з'єднань (одна людина — кілька вкладок/пристроїв)
const onlineUsers = new Map();

// Rate limit для socket-подій: не більше N подій за WINDOW_MS на socket
const RATE_LIMIT = { windowMs: 10_000, max: 30 };
const rateBuckets = new WeakMap(); // socket -> { count, startedAt }

function checkRateLimit(socket) {
  const now = Date.now();
  let bucket = rateBuckets.get(socket);
  if (!bucket || now - bucket.startedAt > RATE_LIMIT.windowMs) {
    bucket = { count: 0, startedAt: now };
    rateBuckets.set(socket, bucket);
  }
  bucket.count++;
  return bucket.count <= RATE_LIMIT.max;
}

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    },
    maxHttpBufferSize: 1e6, // 1 MB на повідомлення
  });

  // 1) JWT-автентифікація підключення
  io.use((socket, next) => {
    try {
      socket.user = verifyAccessToken(socket.handshake.auth?.token);
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.userId;

    // 2) Особиста кімната користувача (для персональних сповіщень)
    socket.join(`user:${userId}`);

    // 3) Онлайн-статус (лічильник для мультивкладок)
    const prev = onlineUsers.get(userId) || 0;
    onlineUsers.set(userId, prev + 1);
    if (prev === 0) {
      io.emit('user:online', { userId });
    }

    // 4) Кімнати загального призначення
    socket.on('room:join', (room, ack) => {
      if (!checkRateLimit(socket)) {
        return ack?.({ ok: false, error: 'rate_limited' });
      }
      if (typeof room !== 'string' || room.length > 100) {
        return ack?.({ ok: false, error: 'invalid_room' });
      }
      socket.join(room);
      ack?.({ ok: true });
    });

    socket.on('room:leave', (room) => {
      if (typeof room === 'string') socket.leave(room);
    });

    // 5) Відновлення пропущених подій
    socket.on('events:replay', async ({ room, lastEventId = 0 }, ack) => {
      if (!checkRateLimit(socket)) {
        return ack?.({ ok: false, error: 'rate_limited' });
      }
      try {
        const events = await require('../config/prisma').realtimeEvent.findMany({
          where: {
            room: String(room),
            id: { gt: Number(lastEventId) || 0 },
          },
          orderBy: { id: 'asc' },
          take: 500,
        });
        ack?.({
          ok: true,
          events: events.map((e) => ({
            id: e.id,
            event: e.event,
            payload: e.payload,
            createdAt: e.createdAt,
          })),
        });
      } catch (err) {
        ack?.({ ok: false, error: err.message });
      }
    });

    // 6) Online-users
    socket.on('users:online', (ack) => {
      ack?.({ ok: true, userIds: [...onlineUsers.keys()] });
    });

    // 7) Відключення
    socket.on('disconnect', () => {
      const c = (onlineUsers.get(userId) || 1) - 1;
      if (c <= 0) {
        onlineUsers.delete(userId);
        io.emit('user:offline', { userId });
      } else {
        onlineUsers.set(userId, c);
      }
    });
  });

  return io;
}

module.exports = { initSocket, onlineUsers };