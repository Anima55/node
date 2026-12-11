const { createHash } = require('node:crypto');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { hashPassword, comparePassword } = require('../utils/password');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

const safeUserSelect = {
  id: true, email: true, username: true, fullName: true,
  bio: true, avatarUrl: true, role: true, createdAt: true, updatedAt: true,
};

async function issueTokens(user) {
  const accessToken = generateAccessToken(user.id, user.role, user.username);
  const refreshToken = generateRefreshToken(user.id);
  const { exp } = verifyRefreshToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      tokenHash: sha256(refreshToken),
      userId: user.id,
      expiresAt: new Date(exp * 1000),
    },
  });

  return { accessToken, refreshToken };
}

exports.register = asyncHandler(async (req, res) => {
  const { email, username, password, fullName, bio, avatarUrl } = req.body;

  if (!email || !username || !password) {
    throw new ApiError(400, 'Email, username та пароль є обов\'язковими');
  }
  if (password.length < 8) {
    throw new ApiError(400, 'Пароль має містити мінімум 8 символів');
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
    throw new ApiError(409, existing.email === email
      ? 'Користувач з таким email вже існує'
      : 'Користувач з таким username вже існує');
  }

    const user = await prisma.user.create({
    data: {
      email, 
      username,
      password: await hashPassword(password),
      fullName, 
      bio, 
      avatarUrl,
      role: 'USER', 
    },
    select: safeUserSelect,
  });

  res.status(201).json({
    message: 'Користувача успішно зареєстровано',
    user,
    tokens: await issueTokens(user),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email та пароль є обов\'язковими');
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await comparePassword(password, user.password))) {
    throw new ApiError(401, 'Невірний email або пароль');
  }

  const { password: _p, ...safeUser } = user;

  res.json({
    message: 'Успішний вхід',
    user: safeUser,
    tokens: await issueTokens(user),
  });
});

exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh токен відсутній');

  try {
    verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Недійсний refresh токен');
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(refreshToken) },
    include: { user: true },
  });

  if (!stored || stored.revokedAt) {
    if (stored) {
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    throw new ApiError(401, 'Недійсний refresh токен');
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  res.json({ tokens: await issueTokens(stored.user) });
});

exports.logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  res.status(204).end();
});

exports.me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: safeUserSelect,
  });
  if (!user) throw new ApiError(404, 'Користувач не знайдений');
  res.json({ user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Поточний та новий пароль є обов\'язковими');
  }
  if (newPassword.length < 8) {
    throw new ApiError(400, 'Новий пароль має містити мінімум 8 символів');
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  if (!user) throw new ApiError(404, 'Користувач не знайдений');

  if (!(await comparePassword(currentPassword, user.password))) {
    throw new ApiError(401, 'Поточний пароль невірний');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { password: await hashPassword(newPassword) },
  });

  await prisma.refreshToken.updateMany({
    where: { userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  res.json({ message: 'Пароль успішно змінено. Увійдіть знову.' });
});