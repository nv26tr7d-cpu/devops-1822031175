const router = require('express').Router();
const course = require('../controllers/courseController');
const enrollment = require('../controllers/enrollmentController');
const material = require('../controllers/materialController');
const assignment = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

// Khóa học
router.get('/', course.listOpenCourses);
router.get('/mine', course.myCourses); // đặt trước '/:id'
router.post('/', authorize('teacher', 'admin'), course.createCourse);
router.get('/:id', course.getCourse);
router.put('/:id', authorize('teacher', 'admin'), course.updateCourse);
router.delete('/:id', authorize('teacher', 'admin'), course.deleteCourse);

// Ghi danh
router.post('/:courseId/enroll', authorize('student'), enrollment.enroll);
router.delete('/:courseId/enroll', authorize('student'), enrollment.unenroll);
router.get('/:courseId/students', authorize('teacher', 'admin'), enrollment.listStudents);

// Tài liệu
router.get('/:courseId/materials', material.listMaterials);
router.post(
  '/:courseId/materials',
  authorize('teacher', 'admin'),
  upload.single('file'),
  material.createMaterial
);

// Bài tập
router.get('/:courseId/assignments', assignment.listAssignments);
router.post('/:courseId/assignments', authorize('teacher', 'admin'), assignment.createAssignment);

module.exports = router;
