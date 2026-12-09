const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const userSelect = { id: true, username: true, fullName: true, avatarUrl: true };

exports.getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, postId } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where = postId ? { postId: Number(postId) } : {};
  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where, skip, take: Number(limit), orderBy: { createdAt: 'desc' },
      include: { author: { select: userSelect }, post: { select: { id: true, content: true } } },
    }),
    prisma.comment.count({ where }),
  ]);
  res.json({ success: true, data: comments, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
});

exports.getById = asyncHandler(async (req, res) => {
  const comment = await prisma.comment.findUnique({
    where: { id: Number(req.params.id) },
    include: { author: { select: userSelect }, post: { select: { id: true, content: true } } },
  });
  if (!comment) throw new ApiError(404, 'Comment not found');
  res.json({ success: true, data: comment });
});

exports.create = asyncHandler(async (req, res) => {
  const { content, authorId, postId } = req.body;
  const [author, post] = await Promise.all([
    prisma.user.findUnique({ where: { id: Number(authorId) } }),
    prisma.post.findUnique({ where: { id: Number(postId) } }),
  ]);
  if (!author) throw new ApiError(404, 'Author not found');
  if (!post) throw new ApiError(404, 'Post not found');
  const comment = await prisma.comment.create({
    data: { content, authorId: Number(authorId), postId: Number(postId) },
    include: { author: { select: userSelect } },
  });
  res.status(201).json({ success: true, data: comment });
});

exports.update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.comment.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Comment not found');
  const comment = await prisma.comment.update({ where: { id }, data: { content: req.body.content } });
  res.json({ success: true, data: comment });
});

exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.comment.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Comment not found');
  await prisma.comment.delete({ where: { id } });
  res.json({ success: true, message: 'Comment deleted' });
});