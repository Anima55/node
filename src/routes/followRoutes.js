const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const controller = require('../controllers/followController');
const validate = require('../middlewares/validate');

router.get('/', controller.getAll);
router.post('/', [
  body('followerId').isInt({ min: 1 }),
  body('followingId').isInt({ min: 1 }),
], validate, controller.create);
router.delete('/:id', [param('id').isInt({ min: 1 })], validate, controller.remove);

module.exports = router;