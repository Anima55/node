const fs = require('node:fs/promises');
const path = require('node:path');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Файл не надано');

  try {
    const file = await prisma.file.create({
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
        uploadedBy: req.user.userId,
      },
    });
    res.status(201).json({ message: 'Файл успішно завантажено', file });
  } catch (err) {
    await fs.unlink(req.file.path).catch(() => {});
    throw err;
  }
});

exports.getFile = asyncHandler(async (req, res) => {
  const file = await prisma.file.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!file) throw new ApiError(404, 'Файл не знайдено');
  res.sendFile(path.resolve(file.path));
});

exports.deleteFile = asyncHandler(async (req, res) => {
  const file = await prisma.file.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!file) throw new ApiError(404, 'Файл не знайдено');

  if (file.uploadedBy !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не маєте прав для видалення цього файлу');
  }

  await prisma.file.delete({ where: { id: file.id } });
  await fs.unlink(file.path).catch(() => {});
  res.json({ message: 'Файл успішно видалено' });
});

exports.myFiles = asyncHandler(async (req, res) => {
  const files = await prisma.file.findMany({
    where: { uploadedBy: req.user.userId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ data: files });
});