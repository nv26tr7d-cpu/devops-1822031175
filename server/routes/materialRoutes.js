const router = require('express').Router();
const { deleteMaterial } = require('../controllers/materialController');
const { protect, authorize } = require('../middleware/auth');

router.delete('/:id', protect, authorize('teacher', 'admin'), deleteMaterial);

module.exports = router;
