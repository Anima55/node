const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const selectSafeUser = {
  id: true, email: true, username: true, fullName: true,
  bio: true, avatarUrl: true, role: true, createdAt: true, updatedAt: true,
};

exports.getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where = search ? {
    OR: [
      { username: { contains: search, mode: 'insensitive' } },
      { fullName: { contains: search, mode: 'insensitive' } },
    ],
  } : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, select: selectSafeUser, skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ]);
  res.json({ success: true, data: users, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
});

exports.getById = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(req.params.id) },
    select: { ...selectSafeUser, _count: { select: { posts: true, followers: true, following: true } } },
  });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, data: user });
});

exports.create = asyncHandler(async (req, res) => {
  const { email, username, password, fullName, bio, avatarUrl, role } = req.body;
  const user = await prisma.user.create({
    data: { email, username, password, fullName, bio, avatarUrl, role },
    select: selectSafeUser,
  });
  res.status(201).json({ success: true, data: user });
});

exports.update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'User not found');
  const { email, username, fullName, bio, avatarUrl, role } = req.body;
  const user = await prisma.user.update({
    where: { id }, data: { email, username, fullName, bio, avatarUrl, role }, select: selectSafeUser,
  });
  res.json({ success: true, data: user });
});

exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'User not found');
  await prisma.user.delete({ where: { id } });
  res.json({ success: true, message: 'User deleted' });
});