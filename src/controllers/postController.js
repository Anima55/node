const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const userSelect = { id: true, username: true, fullName: true, avatarUrl: true };

const SORTABLE = ['createdAt', 'updatedAt'];

exports.getAll = asyncHandler(async (req, res) => {
  const {
    page = 1, limit = 10, authorId, search,
    sortBy = 'createdAt', order = 'desc',
  } = req.query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const skip = (pageNumber - 1) * take;

  const where = {};
  if (authorId) where.authorId = Number(authorId);
  if (search) where.content = { contains: search, mode: 'insensitive' };

  const orderField = SORTABLE.includes(sortBy) ? sortBy : 'createdAt';
  const orderDir = order === 'asc' ? 'asc' : 'desc';

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where, skip, take,
      orderBy: { [orderField]: orderDir },
      include: {
        author: { select: userSelect },
        _count: { select: { comments: true, likes: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);

  res.json({
    success: true,
    data: posts,
    pagination: { page: pageNumber, limit: take, total, pages: Math.ceil(total / take), hasMore: skip + posts.length < total },
  });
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
  const { content, imageUrl } = req.body;
  const post = await prisma.post.create({
    data: { content, imageUrl, authorId: req.user.userId },
    include: { author: { select: userSelect } },
  });
  res.status(201).json({ success: true, data: post });
});

exports.update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Post not found');
  if (existing.authorId !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете редагувати чужий пост');
  }
  const { content, imageUrl } = req.body;
  const post = await prisma.post.update({ where: { id }, data: { content, imageUrl } });
  res.json({ success: true, data: post });
});

exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Post not found');
  if (existing.authorId !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете видаляти чужий пост');
  }
  await prisma.post.delete({ where: { id } });
  res.json({ success: true, message: 'Post deleted' });
});