const prisma = require('../config/prisma');

/**
 * Надсилає подію в кімнату + зберігає її у RealtimeEvent для replay після reconnect.
 * Повертає id збереженої події (клієнт може використати як lastEventId).
 */
async function emitPersisted(io, room, event, payload) {
  if (!io) return null;

  try {
    const stored = await prisma.realtimeEvent.create({
      data: { room, event, payload },
    });
    io.to(room).emit(event, { ...payload, _eventId: stored.id });
    return stored.id;
  } catch (err) {
    console.error('[socket] persist failed:', err.message);
    io.to(room).emit(event, payload);
    return null;
  }
}

module.exports = { emitPersisted };