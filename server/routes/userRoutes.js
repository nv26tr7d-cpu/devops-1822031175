const router = require('express').Router();
const { listUsers, toggleActive, stats } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', stats);
router.get('/', listUsers);
router.patch('/:id/toggle-active', toggleActive);

module.exports = router;
