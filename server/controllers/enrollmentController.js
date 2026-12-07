const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getCourseOrFail, assertOwner } = require('../utils/access');

// POST /api/courses/:courseId/enroll   (student)
exports.enroll = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.courseId);
  if (!course.isOpen) throw new AppError('Khóa học này đã đóng ghi danh', 400);

  const existed = await Enrollment.exists({ course: course._id, student: req.user._id });
  if (existed) throw new AppError('Bạn đã ghi danh khóa học này rồi', 409);

  const enrollment = await Enrollment.create({ course: course._id, student: req.user._id });
  res.status(201).json({ success: true, enrollment });
});

// DELETE /api/courses/:courseId/enroll   (student) - hủy ghi danh
exports.unenroll = asyncHandler(async (req, res) => {
  const result = await Enrollment.deleteOne({ course: req.params.courseId, student: req.user._id });
  if (result.deletedCount === 0) throw new AppError('Bạn chưa ghi danh khóa học này', 404);
  res.json({ success: true, message: 'Đã hủy ghi danh' });
});

// GET /api/courses/:courseId/students   (chủ khóa học / admin)
exports.listStudents = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.courseId);
  assertOwner(req.user, course);

  const enrollments = await Enrollment.find({ course: course._id })
    .sort({ createdAt: 1 })
    .populate('student', 'name email isActive');

  const students = enrollments
    .filter((e) => e.student)
    .map((e) => ({ ...e.student.toObject(), enrolledAt: e.createdAt }));

  res.json({ success: true, students });
});
