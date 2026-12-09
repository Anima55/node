const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const controller = require('../controllers/postController');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');

router.get('/', controller.getAll);
router.get('/:id', [param('id').isInt({ min: 1 })], validate, controller.getById);
router.post('/', authenticate, [
  body('content').isString().isLength({ min: 1, max: 5000 }),
  body('imageUrl').optional().isURL(),
], validate, controller.create);
router.put('/:id', authenticate, [
  param('id').isInt({ min: 1 }),
  body('content').optional().isString().isLength({ min: 1, max: 5000 }),
  body('imageUrl').optional().isURL(),
], validate, controller.update);
router.delete('/:id', authenticate, [param('id').isInt({ min: 1 })], validate, controller.remove);

module.exports = router;