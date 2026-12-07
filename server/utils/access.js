const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('./AppError');

exports.escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.getCourseOrFail = async (id) => {
  const course = await Course.findById(id);
  if (!course) throw new AppError('Không tìm thấy khóa học', 404);
  return course;
};

// Admin hoặc giảng viên sở hữu khóa học
exports.isOwner = (user, course) =>
  user.role === 'admin' || String(course.teacher) === String(user._id);

exports.assertOwner = (user, course) => {
  if (!exports.isOwner(user, course)) {
    throw new AppError('Bạn không phải giảng viên của khóa học này', 403);
  }
};

// Chủ khóa học / admin / sinh viên đã ghi danh mới được xem nội dung
exports.canView = async (user, course) => {
  if (exports.isOwner(user, course)) return true;
  if (user.role !== 'student') return false;
  return !!(await Enrollment.exists({ course: course._id, student: user._id }));
};

exports.assertCanView = async (user, course) => {
  if (!(await exports.canView(user, course))) {
    throw new AppError('Bạn cần ghi danh khóa học này để xem nội dung', 403);
  }
};
