const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, postId, userId } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};
  if (postId) where.postId = Number(postId);
  if (userId) where.userId = Number(userId);
  const [likes, total] = await Promise.all([
    prisma.like.findMany({
      where, skip, take: Number(limit), orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, username: true } },
        post: { select: { id: true, content: true } },
      },
    }),
    prisma.like.count({ where }),
  ]);
  res.json({ success: true, data: likes, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
});

exports.create = asyncHandler(async (req, res) => {
  const { userId, postId } = req.body;
  const [user, post] = await Promise.all([
    prisma.user.findUnique({ where: { id: Number(userId) } }),
    prisma.post.findUnique({ where: { id: Number(postId) } }),
  ]);
  if (!user) throw new ApiError(404, 'User not found');
  if (!post) throw new ApiError(404, 'Post not found');
  const like = await prisma.like.create({ data: { userId: Number(userId), postId: Number(postId) } });
  res.status(201).json({ success: true, data: like });
});

exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.like.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Like not found');
  await prisma.like.delete({ where: { id } });
  res.json({ success: true, message: 'Like removed' });
});