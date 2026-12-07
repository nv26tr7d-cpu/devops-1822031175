const router = require('express').Router();
const assignment = require('../controllers/assignmentController');
const submission = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/:id', assignment.getAssignment);
router.put('/:id', authorize('teacher', 'admin'), assignment.updateAssignment);
router.delete('/:id', authorize('teacher', 'admin'), assignment.deleteAssignment);

// Bài nộp
router.post('/:id/submissions', authorize('student'), upload.single('file'), submission.submit);
router.get('/:id/submissions/me', authorize('student'), submission.mySubmission);
router.get('/:id/submissions', authorize('teacher', 'admin'), submission.listSubmissions);

module.exports = router;
