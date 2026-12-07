// Tạo dữ liệu mẫu:  npm run seed
// CẢNH BÁO: lệnh này XÓA toàn bộ dữ liệu hiện có trong database.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');
const Material = require('./models/Material');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');

(async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany(), Category.deleteMany(), Course.deleteMany(), Enrollment.deleteMany(),
    Material.deleteMany(), Assignment.deleteMany(), Submission.deleteMany(),
  ]);

  const admin = await User.create({ name: 'Quản trị viên', email: 'admin@example.com', password: 'admin123', role: 'admin' });
  const teacher = await User.create({ name: 'Nguyễn Văn Giảng', email: 'teacher@example.com', password: 'teacher123', role: 'teacher' });
  const student = await User.create({ name: 'Trần Thị Sinh', email: 'student@example.com', password: 'student123', role: 'student' });
  await User.create({ name: 'Lê Văn Học', email: 'student2@example.com', password: 'student123', role: 'student' });

  const [cntt, ngoaiNgu] = await Category.create([
    { name: 'Công nghệ thông tin', description: 'Lập trình, mạng, cơ sở dữ liệu...' },
    { name: 'Ngoại ngữ', description: 'Tiếng Anh, Nhật, Hàn...' },
  ]);

  const web = await Course.create({
    title: 'Lập trình Web với MERN Stack',
    description: 'Xây dựng ứng dụng web full-stack với MongoDB, Express, React và Node.js.',
    category: cntt._id,
    teacher: teacher._id,
  });
  await Course.create({
    title: 'Tiếng Anh giao tiếp cơ bản',
    description: 'Các mẫu câu giao tiếp hằng ngày.',
    category: ngoaiNgu._id,
    teacher: teacher._id,
  });

  await Enrollment.create({ course: web._id, student: student._id });

  await Material.create([
    { course: web._id, title: 'Giới thiệu MERN Stack', type: 'reading', content: 'MERN gồm MongoDB, Express.js, React.js và Node.js...' },
    { course: web._id, title: 'Node.js trong 100 giây', type: 'video', url: 'https://www.youtube.com/watch?v=ENrzD9HAZK4' },
  ]);

  const a1 = await Assignment.create({
    course: web._id,
    title: 'Bài tập 1: REST API quản lý todo',
    description: 'Xây dựng API CRUD cho danh sách công việc bằng Express và MongoDB.',
    dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000),
    maxScore: 10,
  });

  await Submission.create({ assignment: a1._id, student: student._id, text: 'Em đã hoàn thành, source code ở link GitHub...' });

  console.log('Seed thành công. Tài khoản demo:');
  console.log(`  admin:   ${admin.email} / admin123`);
  console.log(`  teacher: ${teacher.email} / teacher123`);
  console.log(`  student: ${student.email} / student123`);

  await mongoose.disconnect();
})().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
