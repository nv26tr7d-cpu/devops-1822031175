const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/access');

// GET /api/users?q=&role=   (admin)
exports.listUsers = asyncHandler(async (req, res) => {
  const { q, role } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (q) {
    const re = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: re }, { email: re }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, users });
});

// PATCH /api/users/:id/toggle-active   (admin) - khóa / mở khóa tài khoản
exports.toggleActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);
  if (String(user._id) === String(req.user._id)) {
    throw new AppError('Bạn không thể tự khóa tài khoản của mình', 400);
  }
  if (user.role === 'admin') throw new AppError('Không thể khóa tài khoản admin khác', 400);

  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, user });
});

// GET /api/users/stats   (admin)
exports.stats = asyncHandler(async (req, res) => {
  const [students, teachers, admins, courses, enrollments] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'admin' }),
    Course.countDocuments(),
    Enrollment.countDocuments(),
  ]);
  res.json({ success: true, stats: { students, teachers, admins, courses, enrollments } });
});
