const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const controller = require('../controllers/userController');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');

router.get('/', controller.getAll);
router.get('/:id', [param('id').isInt({ min: 1 })], validate, controller.getById);


router.post('/', authenticate, authorize('ADMIN'), [
  body('email').isEmail().normalizeEmail(),
  body('username').isLength({ min: 3, max: 30 }).matches(/^[a-zA-Z0-9_]+$/),
  body('password').isLength({ min: 8 }),
  body('fullName').optional().isString().isLength({ max: 100 }),
  body('bio').optional().isString().isLength({ max: 500 }),
  body('avatarUrl').optional().isURL(),
  body('role').optional().isIn(['USER', 'MODERATOR', 'ADMIN']),
], validate, controller.create);


router.put('/:id', authenticate, [
  param('id').isInt({ min: 1 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('username').optional().isLength({ min: 3, max: 30 }),
  body('role').optional().isIn(['USER', 'MODERATOR', 'ADMIN']),
], validate, controller.update);


router.delete('/:id', authenticate, authorize('ADMIN'), [param('id').isInt({ min: 1 })], validate, controller.remove);

module.exports = router;