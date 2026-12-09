const express = require('express');
const router = express.Router();
const controller = require('../controllers/fileController');
const { authenticate } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');

/**
 * @swagger
 * tags:
 *   name: Files
 *   description: Завантаження та керування файлами
 */

/**
 * @swagger
 * /api/files/upload:
 *   post:
 *     summary: Завантажити файл
 *     tags: [Files]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file: { type: string, format: binary }
 *     responses:
 *       201: { description: Файл завантажено }
 *       400: { description: Невалідний файл }
 *       401: { description: Не автентифіковано }
 */
router.post('/upload', authenticate, upload.single('file'), controller.uploadFile);

/**
 * @swagger
 * /api/files:
 *   get:
 *     summary: Мої файли
 *     tags: [Files]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Список файлів }
 */
router.get('/', authenticate, controller.myFiles);

/**
 * @swagger
 * /api/files/{id}:
 *   get:
 *     summary: Отримати файл
 *     tags: [Files]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Файл }
 *       404: { description: Не знайдено }
 */
router.get('/:id', controller.getFile);

/**
 * @swagger
 * /api/files/{id}:
 *   delete:
 *     summary: Видалити файл
 *     tags: [Files]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Видалено }
 *       403: { description: Недостатньо прав }
 */
router.delete('/:id', authenticate, controller.deleteFile);

module.exports = router;