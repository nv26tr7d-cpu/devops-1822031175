const Material = require('../models/Material');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { fileInfo, removeFile } = require('../utils/fileHelper');
const { getCourseOrFail, assertOwner, assertCanView } = require('../utils/access');

// GET /api/courses/:courseId/materials
exports.listMaterials = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.courseId);
  await assertCanView(req.user, course);

  const materials = await Material.find({ course: course._id }).sort({ createdAt: 1 });
  res.json({ success: true, materials });
});

// POST /api/courses/:courseId/materials   (multipart: title, type, url | content | file)
exports.createMaterial = asyncHandler(async (req, res) => {
  const { title, type, url, content } = req.body;

  try {
    const course = await getCourseOrFail(req.params.courseId);
    assertOwner(req.user, course);

    const data = { course: course._id, title, type };

    if (type === 'pdf') {
      if (!req.file) throw new AppError('Vui lòng chọn file tài liệu để tải lên', 400);
      Object.assign(data, fileInfo(req.file));
    } else if (type === 'video') {
      if (!url || !/^https?:\/\//i.test(url)) {
        throw new AppError('Vui lòng nhập đường dẫn video hợp lệ (bắt đầu bằng http/https)', 400);
      }
      data.url = url;
    } else if (type === 'reading') {
      if (!content || !content.trim()) throw new AppError('Vui lòng nhập nội dung bài đọc', 400);
      data.content = content;
    } else {
      throw new AppError('Loại tài liệu không hợp lệ (pdf | video | reading)', 400);
    }

    const material = await Material.create(data);
    res.status(201).json({ success: true, material });
  } catch (err) {
    // Có lỗi thì không giữ lại file vừa upload
    if (req.file) removeFile(`/uploads/${req.file.filename}`);
    throw err;
  }
});

// DELETE /api/materials/:id
exports.deleteMaterial = asyncHandler(async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) throw new AppError('Không tìm thấy tài liệu', 404);

  const course = await getCourseOrFail(material.course);
  assertOwner(req.user, course);

  removeFile(material.filePath);
  await material.deleteOne();
  res.json({ success: true, message: 'Đã xóa tài liệu' });
});
