const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const controller = require('../controllers/followController');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');

router.get('/', controller.getAll);

router.post('/', authenticate, [
  body('followingId').isInt({ min: 1 }),
], validate, controller.create);

router.delete('/:id', authenticate, [param('id').isInt({ min: 1 })], validate, controller.remove);

module.exports = router;