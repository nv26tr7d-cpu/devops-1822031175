const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Material = require('../models/Material');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const asyncHandler = require('../utils/asyncHandler');
const { removeFile } = require('../utils/fileHelper');
const { escapeRegex, getCourseOrFail, assertOwner, isOwner } = require('../utils/access');

const POPULATE = [
  { path: 'teacher', select: 'name email' },
  { path: 'category', select: 'name' },
];

// Gắn số sinh viên vào danh sách khóa học (plain objects)
async function withStudentCount(courses) {
  const ids = courses.map((c) => c._id);
  const counts = await Enrollment.aggregate([
    { $match: { course: { $in: ids } } },
    { $group: { _id: '$course', n: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.n]));
  return courses.map((c) => ({ ...c, studentCount: map.get(String(c._id)) || 0 }));
}

// GET /api/courses?q=&category=   - các lớp học đang mở
exports.listOpenCourses = asyncHandler(async (req, res) => {
  const { q, category } = req.query;
  const filter = { isOpen: true };
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;

  const raw = await Course.find(filter).sort({ createdAt: -1 }).populate(POPULATE).lean();
  let courses = await withStudentCount(raw);

  if (req.user.role === 'student') {
    const mine = await Enrollment.find({
      student: req.user._id,
      course: { $in: courses.map((c) => c._id) },
    }).select('course');
    const set = new Set(mine.map((e) => String(e.course)));
    courses = courses.map((c) => ({ ...c, enrolled: set.has(String(c._id)) }));
  }

  res.json({ success: true, courses });
});

// GET /api/courses/mine
//  - teacher: khóa học của mình | student: khóa học đã ghi danh | admin: tất cả
exports.myCourses = asyncHandler(async (req, res) => {
  let raw;
  if (req.user.role === 'student') {
    const enrollments = await Enrollment.find({ student: req.user._id }).sort({ createdAt: -1 });
    const courses = await Course.find({ _id: { $in: enrollments.map((e) => e.course) } })
      .populate(POPULATE)
      .lean();
    raw = courses.map((c) => ({ ...c, enrolled: true }));
  } else {
    const filter = req.user.role === 'teacher' ? { teacher: req.user._id } : {};
    raw = await Course.find(filter).sort({ createdAt: -1 }).populate(POPULATE).lean();
  }
  const courses = await withStudentCount(raw);
  res.json({ success: true, courses });
});

// GET /api/courses/:id
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.id);
  await course.populate(POPULATE);

  const studentCount = await Enrollment.countDocuments({ course: course._id });
  const enrolled =
    req.user.role === 'student'
      ? !!(await Enrollment.exists({ course: course._id, student: req.user._id }))
      : false;

  res.json({
    success: true,
    course: { ...course.toObject(), studentCount, enrolled, isOwner: isOwner(req.user, course) },
  });
});

// POST /api/courses   (teacher, admin)
exports.createCourse = asyncHandler(async (req, res) => {
  const { title, description, category, isOpen } = req.body;
  const course = await Course.create({
    title,
    description,
    category: category || undefined,
    isOpen: isOpen === undefined ? true : isOpen,
    teacher: req.user._id,
  });
  res.status(201).json({ success: true, course });
});

// PUT /api/courses/:id   (chủ khóa học / admin)
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.id);
  assertOwner(req.user, course);

  const { title, description, category, isOpen } = req.body;
  if (title !== undefined) course.title = title;
  if (description !== undefined) course.description = description;
  if (category !== undefined) course.category = category || undefined;
  if (isOpen !== undefined) course.isOpen = isOpen;
  await course.save();

  res.json({ success: true, course });
});

// DELETE /api/courses/:id   (chủ khóa học / admin) - xóa kèm dữ liệu liên quan
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.id);
  assertOwner(req.user, course);

  const materials = await Material.find({ course: course._id });
  materials.forEach((m) => removeFile(m.filePath));

  const assignments = await Assignment.find({ course: course._id }).select('_id');
  const assignmentIds = assignments.map((a) => a._id);
  const submissions = await Submission.find({ assignment: { $in: assignmentIds } });
  submissions.forEach((s) => removeFile(s.filePath));

  await Promise.all([
    Submission.deleteMany({ assignment: { $in: assignmentIds } }),
    Assignment.deleteMany({ course: course._id }),
    Material.deleteMany({ course: course._id }),
    Enrollment.deleteMany({ course: course._id }),
    course.deleteOne(),
  ]);

  res.json({ success: true, message: 'Đã xóa khóa học' });
});
