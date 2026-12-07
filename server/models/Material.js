const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: [true, 'Vui lòng nhập tiêu đề tài liệu'], trim: true, maxlength: 200 },
    // pdf: file tải lên | video: link | reading: bài đọc dạng văn bản
    type: { type: String, enum: ['pdf', 'video', 'reading'], required: true },
    url: { type: String, trim: true },
    content: { type: String },
    filePath: { type: String },
    fileName: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Material', materialSchema);
