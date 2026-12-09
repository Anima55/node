const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const userSelect = { id: true, username: true, fullName: true, avatarUrl: true };

exports.getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, authorId } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where = authorId ? { authorId: Number(authorId) } : {};

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where, skip, take: Number(limit), orderBy: { createdAt: 'desc' },
      include: { author: { select: userSelect }, _count: { select: { comments: true, likes: true } } },
    }),
    prisma.post.count({ where }),
  ]);
  res.json({ success: true, data: posts, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
});

exports.getById = asyncHandler(async (req, res) => {
  const post = await prisma.post.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      author: { select: userSelect },
      comments: { include: { author: { select: userSelect } }, orderBy: { createdAt: 'asc' } },
      likes: { include: { user: { select: userSelect } } },
    },
  });
  if (!post) throw new ApiError(404, 'Post not found');
  res.json({ success: true, data: post });
});

exports.create = asyncHandler(async (req, res) => {
  const { content, imageUrl, authorId } = req.body;
  const author = await prisma.user.findUnique({ where: { id: Number(authorId) } });
  if (!author) throw new ApiError(404, 'Author not found');
  const post = await prisma.post.create({
    data: { content, imageUrl, authorId: Number(authorId) },
    include: { author: { select: userSelect } },
  });
  res.status(201).json({ success: true, data: post });
});

exports.update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Post not found');
  const { content, imageUrl } = req.body;
  const post = await prisma.post.update({ where: { id }, data: { content, imageUrl } });
  res.json({ success: true, data: post });
});

exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Post not found');
  await prisma.post.delete({ where: { id } });
  res.json({ success: true, message: 'Post deleted' });
});