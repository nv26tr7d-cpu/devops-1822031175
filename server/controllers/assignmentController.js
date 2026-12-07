const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { removeFile } = require('../utils/fileHelper');
const { getCourseOrFail, assertOwner, assertCanView, isOwner } = require('../utils/access');

// GET /api/courses/:courseId/assignments
exports.listAssignments = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.courseId);
  await assertCanView(req.user, course);

  const raw = await Assignment.find({ course: course._id }).sort({ dueDate: 1, createdAt: 1 }).lean();
  let assignments = raw;

  if (req.user.role === 'student') {
    const mine = await Submission.find({
      student: req.user._id,
      assignment: { $in: raw.map((a) => a._id) },
    }).lean();
    const map = new Map(mine.map((s) => [String(s.assignment), s]));
    assignments = raw.map((a) => ({ ...a, mySubmission: map.get(String(a._id)) || null }));
  }

  res.json({ success: true, assignments });
});

// POST /api/courses/:courseId/assignments   (chủ khóa học / admin)
exports.createAssignment = asyncHandler(async (req, res) => {
  const course = await getCourseOrFail(req.params.courseId);
  assertOwner(req.user, course);

  const { title, description, dueDate, maxScore } = req.body;
  const assignment = await Assignment.create({
    course: course._id,
    title,
    description,
    dueDate: dueDate || undefined,
    maxScore: maxScore || undefined,
  });
  res.status(201).json({ success: true, assignment });
});

// GET /api/assignments/:id
exports.getAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);

  const course = await getCourseOrFail(assignment.course);
  await assertCanView(req.user, course);

  res.json({
    success: true,
    assignment: {
      ...assignment.toObject(),
      course: { _id: course._id, title: course.title },
      isOwner: isOwner(req.user, course),
    },
  });
});

// PUT /api/assignments/:id   (chủ khóa học / admin)
exports.updateAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  assertOwner(req.user, await getCourseOrFail(assignment.course));

  const { title, description, dueDate, maxScore } = req.body;
  if (title !== undefined) assignment.title = title;
  if (description !== undefined) assignment.description = description;
  if (dueDate !== undefined) assignment.dueDate = dueDate || undefined;
  if (maxScore !== undefined) assignment.maxScore = maxScore;
  await assignment.save();

  res.json({ success: true, assignment });
});

// DELETE /api/assignments/:id   (chủ khóa học / admin)
exports.deleteAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  assertOwner(req.user, await getCourseOrFail(assignment.course));

  const submissions = await Submission.find({ assignment: assignment._id });
  submissions.forEach((s) => removeFile(s.filePath));
  await Submission.deleteMany({ assignment: assignment._id });
  await assignment.deleteOne();

  res.json({ success: true, message: 'Đã xóa bài tập' });
});
