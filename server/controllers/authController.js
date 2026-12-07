const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

// POST /api/auth/register  (chỉ cho phép đăng ký student / teacher)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const safeRole = role === 'teacher' ? 'teacher' : 'student';

  if (email && (await User.findOne({ email: String(email).toLowerCase() }))) {
    throw new AppError('Email đã được sử dụng', 409);
  }

  const user = await User.create({ name, email, password, role: safeRole });
  res.status(201).json({ success: true, token: generateToken(user._id), user });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Vui lòng nhập email và mật khẩu', 400);

  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Email hoặc mật khẩu không đúng', 401);
  }
  if (!user.isActive) throw new AppError('Tài khoản của bạn đã bị khóa', 403);

  res.json({ success: true, token: generateToken(user._id), user });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/me   body: { name }  - cập nhật hồ sơ
exports.updateProfile = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) throw new AppError('Họ tên không được để trống', 400);

  req.user.name = name;
  await req.user.save();
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/password   body: { currentPassword, newPassword }
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Vui lòng nhập đủ mật khẩu hiện tại và mật khẩu mới', 400);

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    throw new AppError('Mật khẩu hiện tại không đúng', 400);
  }

  user.password = newPassword; // được băm lại trong pre('save')
  await user.save();
  res.json({ success: true, message: 'Đã đổi mật khẩu' });
});
