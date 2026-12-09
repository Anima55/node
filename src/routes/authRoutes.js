const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const controller = require('../controllers/authController');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Реєстрація, вхід, токени
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Реєстрація нового користувача
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, username, password]
 *             properties:
 *               email: { type: string, format: email }
 *               username: { type: string, minLength: 3, maxLength: 30 }
 *               password: { type: string, minLength: 8 }
 *               fullName: { type: string }
 *     responses:
 *       201: { description: Користувача зареєстровано }
 *       400: { description: Помилка валідації }
 *       409: { description: Користувач вже існує }
 */
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('username').isLength({ min: 3, max: 30 }).matches(/^[a-zA-Z0-9_]+$/),
  body('password').isLength({ min: 8 }),
  body('fullName').optional().isString().isLength({ max: 100 }),
], validate, controller.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вхід користувача
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Успішний вхід }
 *       401: { description: Невірні дані }
 */
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isString().notEmpty(),
], validate, controller.login);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Оновлення пари токенів (ротація)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200: { description: Токени оновлено }
 *       401: { description: Недійсний токен }
 */
router.post('/refresh', controller.refresh);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Вихід (відкликання refresh токена)
 *     tags: [Authentication]
 *     responses:
 *       204: { description: Токен відкликано }
 */
router.post('/logout', controller.logout);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Поточний користувач
 *     tags: [Authentication]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Дані користувача }
 *       401: { description: Не автентифіковано }
 */
router.get('/me', authenticate, controller.me);

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     summary: Зміна паролю
 *     tags: [Authentication]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string, minLength: 8 }
 *     responses:
 *       200: { description: Пароль змінено }
 *       401: { description: Поточний пароль невірний }
 */
router.post('/change-password', authenticate, [
  body('currentPassword').isString().notEmpty(),
  body('newPassword').isLength({ min: 8 }),
], validate, controller.changePassword);

module.exports = router;