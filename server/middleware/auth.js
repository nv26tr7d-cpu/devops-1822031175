const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Xác thực JWT trong header Authorization: Bearer <token>
exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) throw new AppError('Bạn chưa đăng nhập', 401);

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError('Token không hợp lệ hoặc đã hết hạn', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('Tài khoản không tồn tại', 401);
  if (!user.isActive) throw new AppError('Tài khoản của bạn đã bị khóa', 403);

  req.user = user;
  next();
});

// Phân quyền theo vai trò: authorize('teacher', 'admin')
exports.authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Bạn không có quyền thực hiện thao tác này', 403));
    }
    next();
  };
