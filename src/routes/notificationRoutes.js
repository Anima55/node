const express = require('express');
const router = express.Router();
const controller = require('../controllers/notificationController');
const { authenticate } = require('../middlewares/auth');

router.get('/', authenticate, controller.list);
router.put('/read-all', authenticate, controller.markAllRead);
router.put('/:id/read', authenticate, controller.markRead);
router.delete('/:id', authenticate, controller.remove);

module.exports = router;