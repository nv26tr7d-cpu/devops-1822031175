const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// Thông tin file sau khi multer lưu
exports.fileInfo = (file) => {
  if (!file) return {};
  return {
    filePath: `/uploads/${file.filename}`,
    // multer đọc tên file theo latin1 -> chuyển lại về utf8 để giữ dấu tiếng Việt
    fileName: Buffer.from(file.originalname, 'latin1').toString('utf8'),
  };
};

// Xóa file trong thư mục uploads (bỏ qua nếu không tồn tại / nằm ngoài thư mục)
exports.removeFile = (filePath) => {
  if (!filePath) return;
  const full = path.join(UPLOAD_DIR, path.basename(filePath));
  fs.unlink(full, () => {});
};

exports.UPLOAD_DIR = UPLOAD_DIR;
