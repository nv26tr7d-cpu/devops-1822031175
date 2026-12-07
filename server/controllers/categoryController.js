const Category = require('../models/Category');
const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/categories
exports.listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ success: true, categories });
});

// POST /api/categories   (admin)
exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const category = await Category.create({ name, description });
  res.status(201).json({ success: true, category });
});

// PUT /api/categories/:id   (admin)
exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Không tìm thấy danh mục', 404);

  if (req.body.name !== undefined) category.name = req.body.name;
  if (req.body.description !== undefined) category.description = req.body.description;
  await category.save();
  res.json({ success: true, category });
});

// DELETE /api/categories/:id   (admin)
exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Không tìm thấy danh mục', 404);

  const used = await Course.countDocuments({ category: category._id });
  if (used > 0) {
    throw new AppError(`Danh mục đang được dùng bởi ${used} khóa học, không thể xóa`, 400);
  }
  await category.deleteOne();
  res.json({ success: true, message: 'Đã xóa danh mục' });
});
