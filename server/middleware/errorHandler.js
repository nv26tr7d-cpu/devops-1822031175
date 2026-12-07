module.exports = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ';

  if (err.name === 'CastError') {
    status = 400;
    message = 'ID không hợp lệ';
  } else if (err.code === 11000) {
    status = 409;
    message = `Dữ liệu đã tồn tại (${Object.keys(err.keyValue || {}).join(', ')})`;
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join('; ');
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File vượt quá dung lượng tối đa 10MB' : err.message;
  }

  if (status === 500) console.error(err);

  res.status(status).json({
    success: false,
    message: status === 500 && process.env.NODE_ENV === 'production' ? 'Lỗi máy chủ' : message,
  });
};
