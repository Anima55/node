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
  const { followerId, followingId } = req.body;
  if (Number(followerId) === Number(followingId)) throw new ApiError(400, 'Cannot follow yourself');
  const [follower, following] = await Promise.all([
    prisma.user.findUnique({ where: { id: Number(followerId) } }),
    prisma.user.findUnique({ where: { id: Number(followingId) } }),
  ]);
  if (!follower) throw new ApiError(404, 'Follower user not found');
  if (!following) throw new ApiError(404, 'Following user not found');
  const follow = await prisma.follow.create({ data: { followerId: Number(followerId), followingId: Number(followingId) } });
  res.status(201).json({ success: true, data: follow });
});

exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.follow.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Follow not found');
  await prisma.follow.delete({ where: { id } });
  res.json({ success: true, message: 'Unfollowed' });
});