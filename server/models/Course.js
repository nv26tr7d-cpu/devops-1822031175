const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tên khóa học'],
      trim: true,
      maxlength: [150, 'Tên khóa học tối đa 150 ký tự'],
    },
    description: { type: String, trim: true, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isOpen: { type: Boolean, default: true }, // true: đang mở ghi danh
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
