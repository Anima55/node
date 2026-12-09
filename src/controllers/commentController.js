const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const userSelect = { id: true, username: true, fullName: true, avatarUrl: true };


exports.getAll = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    postId,
    authorId,
    search,
  } = req.query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const skip = (pageNumber - 1) * take;

  const where = {};
  if (postId) where.postId = Number(postId);
  if (authorId) where.authorId = Number(authorId);
  if (search) where.content = { contains: search, mode: 'insensitive' };

  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: userSelect },
        post: { select: { id: true, content: true } },
      },
    }),
    prisma.comment.count({ where }),
  ]);

  res.json({
    success: true,
    data: comments,
    pagination: {
      page: pageNumber,
      limit: take,
      total,
      pages: Math.ceil(total / take),
      hasMore: skip + comments.length < total,
    },
  });
});


exports.getById = asyncHandler(async (req, res) => {
  const comment = await prisma.comment.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      author: { select: userSelect },
      post: { select: { id: true, content: true } },
    },
  });
  if (!comment) throw new ApiError(404, 'Comment not found');
  res.json({ success: true, data: comment });
});


exports.create = asyncHandler(async (req, res) => {
  const { content, postId } = req.body;
  const authorId = req.user.userId; 


  const post = await prisma.post.findUnique({ where: { id: Number(postId) } });
  if (!post) throw new ApiError(404, 'Post not found');

  const comment = await prisma.comment.create({
    data: {
      content,
      authorId,
      postId: Number(postId),
    },
    include: { author: { select: userSelect } },
  });

  res.status(201).json({ success: true, data: comment });
});


exports.update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.comment.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Comment not found');


  if (existing.authorId !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете редагувати чужий коментар');
  }

  const comment = await prisma.comment.update({
    where: { id },
    data: { content: req.body.content },
    include: { author: { select: userSelect } },
  });
  res.json({ success: true, data: comment });
});


exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.comment.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Comment not found');


  if (existing.authorId !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете видаляти чужий коментар');
  }

  await prisma.comment.delete({ where: { id } });
  res.json({ success: true, message: 'Comment deleted' });
});