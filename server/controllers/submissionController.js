const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { fileInfo, removeFile } = require('../utils/fileHelper');
const { getCourseOrFail, assertOwner, assertCanView } = require('../utils/access');

async function getAssignmentOrFail(id) {
  const assignment = await Assignment.findById(id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  return assignment;
}

// POST /api/assignments/:id/submissions   (student; multipart: text, file)
// Nộp lần đầu hoặc nộp lại (khi chưa được chấm)
exports.submit = asyncHandler(async (req, res) => {
  try {
    const assignment = await getAssignmentOrFail(req.params.id);
    const course = await getCourseOrFail(assignment.course);
    await assertCanView(req.user, course); // sinh viên phải đã ghi danh

    const text = (req.body.text || '').trim();
    if (!text && !req.file) throw new AppError('Vui lòng nhập nội dung hoặc đính kèm file', 400);

    const isLate = !!assignment.dueDate && new Date() > assignment.dueDate;
    let submission = await Submission.findOne({ assignment: assignment._id, student: req.user._id });

    if (submission) {
      if (submission.score !== null && submission.score !== undefined) {
        throw new AppError('Bài của bạn đã được chấm điểm, không thể nộp lại', 400);
      }
      if (req.file) {
        removeFile(submission.filePath); // thay file cũ
        Object.assign(submission, fileInfo(req.file));
      }
      submission.text = text;
      submission.isLate = isLate;
      await submission.save();
    } else {
      submission = await Submission.create({
        assignment: assignment._id,
        student: req.user._id,
        text,
        isLate,
        ...fileInfo(req.file),
      });
    }

    res.status(201).json({ success: true, submission });
  } catch (err) {
    if (req.file) removeFile(`/uploads/${req.file.filename}`);
    throw err;
  }
});

// GET /api/assignments/:id/submissions/me   (student)
exports.mySubmission = asyncHandler(async (req, res) => {
  const assignment = await getAssignmentOrFail(req.params.id);
  await assertCanView(req.user, await getCourseOrFail(assignment.course));

  const submission = await Submission.findOne({ assignment: assignment._id, student: req.user._id });
  res.json({ success: true, submission });
});

// GET /api/assignments/:id/submissions   (chủ khóa học / admin)
exports.listSubmissions = asyncHandler(async (req, res) => {
  const assignment = await getAssignmentOrFail(req.params.id);
  assertOwner(req.user, await getCourseOrFail(assignment.course));

  const submissions = await Submission.find({ assignment: assignment._id })
    .sort({ createdAt: 1 })
    .populate('student', 'name email');
  res.json({ success: true, submissions });
});

// PUT /api/submissions/:id/grade   (chủ khóa học / admin)  body: { score, feedback }
exports.grade = asyncHandler(async (req, res) => {
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw new AppError('Không tìm thấy bài nộp', 404);

  const assignment = await getAssignmentOrFail(submission.assignment);
  assertOwner(req.user, await getCourseOrFail(assignment.course));

  const score = Number(req.body.score);
  if (req.body.score === '' || req.body.score === null || req.body.score === undefined || Number.isNaN(score)) {
    throw new AppError('Điểm phải là một số', 400);
  }
  if (score < 0 || score > assignment.maxScore) {
    throw new AppError(`Điểm phải từ 0 đến ${assignment.maxScore}`, 400);
  }

  submission.score = score;
  submission.feedback = req.body.feedback || '';
  submission.gradedAt = new Date();
  await submission.save();
  await submission.populate('student', 'name email');

  res.json({ success: true, submission });
});

// GET /api/submissions/mine   (student) - bảng điểm của tôi
exports.mySubmissions = asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ student: req.user._id })
    .sort({ updatedAt: -1 })
    .populate('assignment', 'title maxScore course')
    .lean();

  const courseIds = [...new Set(submissions.map((s) => String(s.assignment?.course)).filter(Boolean))];
  const courses = await Course.find({ _id: { $in: courseIds } }).select('title').lean();
  const titleMap = new Map(courses.map((c) => [String(c._id), c.title]));

  const result = submissions
    .filter((s) => s.assignment)
    .map((s) => ({ ...s, courseTitle: titleMap.get(String(s.assignment.course)) || '' }));

  res.json({ success: true, submissions: result });
});
