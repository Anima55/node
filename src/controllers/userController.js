const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { hashPassword } = require('../utils/password'); // <--- ОСЬ ЦЕЙ РЯДОК БУВ ВІДСУТНІЙ

const safeUserSelect = {
  id: true,
  email: true,
  username: true,
  fullName: true,
  bio: true,
  avatarUrl: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'username', 'email'];

// GET /api/users
exports.getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, role, sortBy = 'createdAt', order = 'desc' } = req.query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const skip = (pageNumber - 1) * take;

  const where = {};

  if (search) {
    where.OR = [
      { username: { contains: search, mode: 'insensitive' } },
      { fullName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (role) {
    where.role = role;
  }

  const orderField = SORTABLE_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
  const orderDir = order === 'asc' ? 'asc' : 'desc';

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: safeUserSelect,
      skip,
      take,
      orderBy: { [orderField]: orderDir },
    }),
    prisma.user.count({ where }),
  ]);

  res.json({
    success: true,
    data: users,
    pagination: {
      page: pageNumber,
      limit: take,
      total,
      pages: Math.ceil(total / take),
      hasMore: skip + users.length < total,
    },
  });
});

// GET /api/users/:id
exports.getById = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(req.params.id) },
    select: {
      ...safeUserSelect,
      _count: { select: { posts: true, followers: true, following: true } },
    },
  });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, data: user });
});

// POST /api/users (Викликається адміном з фронтенду)
exports.create = asyncHandler(async (req, res) => {
  const { email, username, password, fullName, bio, avatarUrl, role } = req.body;

  // Перевіряємо, чи не зайнятий email або username
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
    throw new ApiError(409, existing.email === email ? 'Email вже зайнятий' : 'Username вже зайнятий');
  }

  const user = await prisma.user.create({
    data: { 
      email, 
      username, 
      password: await hashPassword(password), // <--- ТЕПЕР ПРАЦЮЄ
      fullName, 
      bio, 
      avatarUrl, 
      role: role || 'USER' 
    },
    select: safeUserSelect,
  });
  
  res.status(201).json({ success: true, data: user });
});

// PUT /api/users/:id
exports.update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);

  if (req.user.userId !== id && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете редагувати чужий профіль');
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'User not found');

  const { email, username, fullName, bio, avatarUrl, role, password } = req.body;

  const data = { email, username, fullName, bio, avatarUrl };

  if (req.user.role === 'ADMIN' && role) {
    data.role = role;
  }
  
  // Якщо адмін змінює пароль через редагування, його теж треба захешувати
  if (password) {
    data.password = await hashPassword(password);
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    select: safeUserSelect,
  });

  res.json({ success: true, data: user });
});

// DELETE /api/users/:id (Тільки ADMIN)
exports.remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'User not found');
  
  if (req.user.userId === id) {
    throw new ApiError(400, 'Ви не можете видалити самого себе');
  }

  await prisma.user.delete({ where: { id } });
  res.json({ success: true, message: 'User deleted' });
});