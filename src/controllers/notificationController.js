const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/notifications?page=1&limit=20&unreadOnly=true
exports.list = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, unreadOnly } = req.query;
  const pageNumber = Math.max(Number(page) || 1, 1);
  const take = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const skip = (pageNumber - 1) * take;

  const where = { userId: req.user.userId };
  if (unreadOnly === 'true') where.readAt = null;

  const [items, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where, skip, take,
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: { userId: req.user.userId, readAt: null },
    }),
  ]);

  res.json({
    success: true,
    data: items,
    unreadCount,
    pagination: { page: pageNumber, limit: take, total, pages: Math.ceil(total / take) },
  });
});

// PUT /api/notifications/:id/read
exports.markRead = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.notification.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Notification not found');
  if (existing.userId !== req.user.userId) throw new ApiError(403, 'Not yours');

  const notification = await prisma.notification.update({
    where: { id }, data: { readAt: new Date() },
  });
  res.json({ success: true, data: notification });
});

// PUT /api/notifications/read-all
exports.markAllRead = asyncHandler(async (req, res) => {
  const result = await prisma.notification.updateMany({
    where: { userId: req.user.userId, readAt: null },
    data: { readAt: new Date() },
  });
  res.json({ success: true, updated: result.count });
});

// DELETE /api/notifications/:id
exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.notification.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Notification not found');
  if (existing.userId !== req.user.userId) throw new ApiError(403, 'Not yours');
  await prisma.notification.delete({ where: { id } });
  res.json({ success: true, message: 'Deleted' });
});