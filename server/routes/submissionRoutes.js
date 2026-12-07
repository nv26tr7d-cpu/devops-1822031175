const router = require('express').Router();
const { grade, mySubmissions } = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/mine', authorize('student'), mySubmissions);
router.put('/:id/grade', authorize('teacher', 'admin'), grade);

module.exports = router;
