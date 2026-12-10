const prisma = require('../config/prisma');

/**
 * Створює сповіщення і штовхає його в особисту кімнату користувача.
 * @param {import('socket.io').Server | null} io
 * @param {{userId:number, type:'LIKE'|'COMMENT'|'FOLLOW'|'SYSTEM', priority?:number, title:string, message:string, data?:object}} payload
 */
async function createNotification(io, { userId, type, priority = 0, title, message, data }) {
  const notification = await prisma.notification.create({
    data: { userId, type, priority, title, message, data },
  });

  if (io) {
    io.to(`user:${userId}`).emit('notification', notification);
  }

  return notification;
}

/**
 * Пакетне створення сповіщень (createMany) + один push кожному адресату.
 */
async function batchCreateNotifications(io, items) {
  if (!items?.length) return [];

  await prisma.notification.createMany({ data: items });

  // createMany не повертає створені записи — вибираємо за (userId, createdAt)
  const userIds = [...new Set(items.map((i) => i.userId))];
  const cutoff = new Date(Date.now() - 5_000);
  const created = await prisma.notification.findMany({
    where: { userId: { in: userIds }, createdAt: { gte: cutoff } },
    orderBy: { createdAt: 'desc' },
  });

  if (io) {
    created.forEach((n) => io.to(`user:${n.userId}`).emit('notification', n));
  }

  return created;
}

module.exports = { createNotification, batchCreateNotifications };