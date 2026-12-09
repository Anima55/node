const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, followerId, followingId } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};
  if (followerId) where.followerId = Number(followerId);
  if (followingId) where.followingId = Number(followingId);
  const [follows, total] = await Promise.all([
    prisma.follow.findMany({
      where, skip, take: Number(limit), orderBy: { createdAt: 'desc' },
      include: {
        follower: { select: { id: true, username: true } },
        following: { select: { id: true, username: true } },
      },
    }),
    prisma.follow.count({ where }),
  ]);
  res.json({ success: true, data: follows, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
});

exports.create = asyncHandler(async (req, res) => {
  const { followingId } = req.body;
  const followerId = req.user.userId;

  if (followerId === Number(followingId)) {
    throw new ApiError(400, 'Cannot follow yourself');
  }

  const following = await prisma.user.findUnique({ where: { id: Number(followingId) } });
  if (!following) throw new ApiError(404, 'Following user not found');

  const follow = await prisma.follow.create({
    data: { followerId, followingId: Number(followingId) },
  });
  res.status(201).json({ success: true, data: follow });
});

exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const follow = await prisma.follow.findUnique({ where: { id } });
  if (!follow) throw new ApiError(404, 'Follow not found');
  if (follow.followerId !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете відписувати інших');
  }
  await prisma.follow.delete({ where: { id } });
  res.json({ success: true, message: 'Unfollowed' });
});