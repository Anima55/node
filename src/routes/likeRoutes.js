const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const controller = require('../controllers/likeController');
const validate = require('../middlewares/validate');

router.get('/', controller.getAll);
router.post('/', [
  body('userId').isInt({ min: 1 }),
  body('postId').isInt({ min: 1 }),
], validate, controller.create);
router.delete('/:id', [param('id').isInt({ min: 1 })], validate, controller.remove);

module.exports = router;