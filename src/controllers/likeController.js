const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');


exports.getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, postId, userId } = req.query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const skip = (pageNumber - 1) * take;

  const where = {};
  if (postId) where.postId = Number(postId);
  if (userId) where.userId = Number(userId);

  const [likes, total] = await Promise.all([
    prisma.like.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, username: true } },
        post: { select: { id: true, content: true } },
      },
    }),
    prisma.like.count({ where }),
  ]);

  res.json({
    success: true,
    data: likes,
    pagination: {
      page: pageNumber,
      limit: take,
      total,
      pages: Math.ceil(total / take),
      hasMore: skip + likes.length < total,
    },
  });
});


exports.create = asyncHandler(async (req, res) => {
  const { postId } = req.body;
  const userId = req.user.userId; // ← з токена, не з body

  const post = await prisma.post.findUnique({ where: { id: Number(postId) } });
  if (!post) throw new ApiError(404, 'Post not found');


  const like = await prisma.like.create({
    data: { userId, postId: Number(postId) },
    include: {
      user: { select: { id: true, username: true } },
      post: { select: { id: true, content: true } },
    },
  });

  res.status(201).json({ success: true, data: like });
});


exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const like = await prisma.like.findUnique({ where: { id } });
  if (!like) throw new ApiError(404, 'Like not found');


  if (like.userId !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете знімати чужі лайки');
  }

  await prisma.like.delete({ where: { id } });
  res.json({ success: true, message: 'Like removed' });
});