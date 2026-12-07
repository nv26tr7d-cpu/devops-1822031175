# 🎓 Hệ thống Lớp học Trực tuyến (Online Classroom) – MERN Stack

Nền tảng học tập trực tuyến cho phép **giảng viên** tạo khóa học, đăng tải tài liệu, giao bài tập; **sinh viên** ghi danh, học, nộp bài và xem điểm; **quản trị viên** quản lý người dùng và danh mục.

## Công nghệ

| Tầng | Công nghệ |
|------|-----------|
| Frontend | React 18 (Functional Components + Hooks), React Router 6, Axios, **React Context** (quản lý state đăng nhập), CSS thuần responsive, Vite |
| Backend | Node.js, Express 4, kiến trúc REST (Routes → Controllers → Models), JWT, bcryptjs, Multer (upload file) |
| Database | MongoDB + Mongoose |

## Tính năng

- **Xác thực & phân quyền**: đăng ký / đăng nhập bằng JWT; 3 vai trò `admin`, `teacher`, `student`; middleware `protect` + `authorize`.
- **Giảng viên**: CRUD khóa học của mình · đăng tải tài liệu (file PDF/Word/..., link video, bài đọc) · tạo bài tập · xem danh sách sinh viên ghi danh · chấm điểm + nhận xét.
- **Sinh viên**: xem các lớp đang mở (tìm kiếm / lọc danh mục) · ghi danh / hủy ghi danh · xem & tải tài liệu · nộp bài (text và/hoặc file, nộp lại được khi chưa chấm) · xem bảng điểm.
- **Admin**: xem thống kê · khóa / mở khóa tài khoản · CRUD danh mục khóa học.
- **Bảng điều khiển (Dashboard)** theo vai trò: sinh viên thấy bài tập cần làm, điểm gần đây, điểm trung bình; giảng viên thấy thống kê khóa học; admin thấy thống kê toàn hệ thống.
- **Hồ sơ cá nhân**: đổi họ tên, đổi mật khẩu. Giảng viên có thể **sửa / xóa bài tập**.
- Giao diện hiện đại, responsive (menu mobile), có thông báo (toast), trạng thái đang tải (skeleton) và trạng thái rỗng.
- Xử lý lỗi tập trung (validation, CastError, trùng dữ liệu, lỗi upload, JWT hết hạn...).

## Cấu trúc thư mục

```
mern-online-classroom/
├── server/
│   ├── config/db.js
│   ├── models/        User, Category, Course, Enrollment, Material, Assignment, Submission
│   ├── middleware/    auth (JWT + phân quyền), upload (multer), errorHandler, notFound
│   ├── controllers/
│   ├── routes/
│   ├── utils/
│   ├── uploads/       (file người dùng tải lên – không push lên git)
│   ├── app.js · server.js · seed.js
│   └── .env.example
└── client/
    ├── src/
    │   ├── api/axios.js         (axios + gắn JWT tự động)
    │   ├── context/             AuthContext, ToastContext
    │   ├── components/          Navbar, Footer, Icon, AuthLayout, EmptyState, ProtectedRoute, CourseCard,
    │   │                        MaterialsTab, AssignmentsTab, StudentsTab
    │   └── pages/               Login, Register, Dashboard, Home (Khám phá), MyCourses, CourseForm,
    │                            CourseDetail, AssignmentDetail, MyGrades, Profile, AdminUsers, AdminCategories
    └── vite.config.js           (proxy /api → http://localhost:5000)
```

## Hướng dẫn cài đặt & chạy local

**Yêu cầu:** Node.js ≥ 18, MongoDB (cài local hoặc dùng [MongoDB Atlas](https://www.mongodb.com/atlas)).

### 1. Clone project

```bash
git clone <link-repo-cua-ban>
cd mern-online-classroom
```

### 2. Chạy Backend

```bash
cd server
npm install
cp .env.example .env        # Windows (cmd): copy .env.example .env
# mở .env và sửa MONGO_URI, JWT_SECRET cho phù hợp
npm run seed                # (tùy chọn) tạo dữ liệu mẫu – XÓA dữ liệu cũ trong DB
npm start                   # hoặc: npm run dev (tự reload, dùng nodemon)
```

API chạy tại `http://localhost:5000` (kiểm tra: `GET /api/health`).

### 3. Chạy Frontend (terminal khác)

```bash
cd client
npm install
npm start                   # hoặc: npm run dev
```

Mở `http://localhost:5173`.

### Tài khoản demo (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | admin@example.com | admin123 |
| Giảng viên | teacher@example.com | teacher123 |
| Sinh viên | student@example.com | student123 |

> Tài khoản **admin** chỉ tạo được qua seed (đăng ký công khai chỉ cho phép student/teacher).

### Biến môi trường (`server/.env`)

| Biến | Ý nghĩa |
|------|---------|
| `PORT` | Cổng backend (mặc định 5000) |
| `MONGO_URI` | Chuỗi kết nối MongoDB |
| `JWT_SECRET` | Khóa bí mật ký JWT |
| `JWT_EXPIRES_IN` | Thời hạn token (mặc định 7d) |
| `CLIENT_URL` | Origin của frontend cho CORS |

## Thiết kế cơ sở dữ liệu

```mermaid
erDiagram
    USER ||--o{ COURSE : "dạy (teacher)"
    CATEGORY ||--o{ COURSE : "phân loại"
    USER ||--o{ ENROLLMENT : "ghi danh (student)"
    COURSE ||--o{ ENROLLMENT : "có"
    COURSE ||--o{ MATERIAL : "chứa"
    COURSE ||--o{ ASSIGNMENT : "giao"
    ASSIGNMENT ||--o{ SUBMISSION : "nhận"
    USER ||--o{ SUBMISSION : "nộp (student)"
```

| Collection | Trường chính |
|------------|--------------|
| **users** | name, email (unique), password (bcrypt), role (`admin`/`teacher`/`student`), isActive |
| **categories** | name (unique), description |
| **courses** | title, description, category → categories, teacher → users, isOpen |
| **enrollments** | course → courses, student → users · *unique (course, student)* |
| **materials** | course, title, type (`pdf`/`video`/`reading`), url, content, filePath, fileName |
| **assignments** | course, title, description, dueDate, maxScore |
| **submissions** | assignment, student, text, filePath, fileName, isLate, score, feedback, gradedAt · *unique (assignment, student)* |

## Tài liệu API

Mọi endpoint (trừ register/login) cần header `Authorization: Bearer <token>`. Response dạng `{ success, ... }`; lỗi: `{ success: false, message }`.

### Auth
| Method | Endpoint | Quyền | Mô tả |
|--------|----------|-------|-------|
| POST | `/api/auth/register` | Public | Đăng ký (`name, email, password, role: student|teacher`) |
| POST | `/api/auth/login` | Public | Đăng nhập, trả về `token` + `user` |
| GET | `/api/auth/me` | Đã đăng nhập | Thông tin người dùng hiện tại |
| PUT | `/api/auth/me` | Đã đăng nhập | Cập nhật hồ sơ (`name`) |
| PUT | `/api/auth/password` | Đã đăng nhập | Đổi mật khẩu (`currentPassword`, `newPassword`) |

### Người dùng & danh mục (Admin)
| Method | Endpoint | Quyền | Mô tả |
|--------|----------|-------|-------|
| GET | `/api/users?q=&role=` | Admin | Danh sách người dùng |
| GET | `/api/users/stats` | Admin | Thống kê hệ thống |
| PATCH | `/api/users/:id/toggle-active` | Admin | Khóa / mở khóa tài khoản |
| GET | `/api/categories` | Đã đăng nhập | Danh sách danh mục |
| POST | `/api/categories` | Admin | Thêm danh mục |
| PUT | `/api/categories/:id` | Admin | Sửa danh mục |
| DELETE | `/api/categories/:id` | Admin | Xóa danh mục (không xóa nếu đang được dùng) |

### Khóa học & ghi danh
| Method | Endpoint | Quyền | Mô tả |
|--------|----------|-------|-------|
| GET | `/api/courses?q=&category=` | Đã đăng nhập | Các lớp đang mở |
| GET | `/api/courses/mine` | Đã đăng nhập | Lớp của tôi (teacher: đã tạo, student: đã ghi danh, admin: tất cả) |
| GET | `/api/courses/:id` | Đã đăng nhập | Chi tiết khóa học |
| POST | `/api/courses` | Teacher, Admin | Tạo khóa học |
| PUT | `/api/courses/:id` | Chủ khóa học, Admin | Cập nhật |
| DELETE | `/api/courses/:id` | Chủ khóa học, Admin | Xóa (kèm tài liệu, bài tập, bài nộp, ghi danh) |
| POST | `/api/courses/:courseId/enroll` | Student | Ghi danh |
| DELETE | `/api/courses/:courseId/enroll` | Student | Hủy ghi danh |
| GET | `/api/courses/:courseId/students` | Chủ khóa học, Admin | Danh sách sinh viên đã ghi danh |

### Tài liệu
| Method | Endpoint | Quyền | Mô tả |
|--------|----------|-------|-------|
| GET | `/api/courses/:courseId/materials` | Chủ khóa học / SV đã ghi danh | Danh sách tài liệu |
| POST | `/api/courses/:courseId/materials` | Chủ khóa học, Admin | Đăng tải (`multipart/form-data`: `title`, `type`, `file` \| `url` \| `content`) |
| DELETE | `/api/materials/:id` | Chủ khóa học, Admin | Xóa tài liệu |

### Bài tập & bài nộp
| Method | Endpoint | Quyền | Mô tả |
|--------|----------|-------|-------|
| GET | `/api/courses/:courseId/assignments` | Chủ khóa học / SV đã ghi danh | Danh sách bài tập |
| POST | `/api/courses/:courseId/assignments` | Chủ khóa học, Admin | Tạo bài tập |
| GET | `/api/assignments/:id` | Chủ khóa học / SV đã ghi danh | Chi tiết bài tập |
| PUT | `/api/assignments/:id` | Chủ khóa học, Admin | Cập nhật bài tập |
| DELETE | `/api/assignments/:id` | Chủ khóa học, Admin | Xóa bài tập |
| POST | `/api/assignments/:id/submissions` | Student | Nộp / nộp lại bài (`multipart`: `text`, `file`) |
| GET | `/api/assignments/:id/submissions/me` | Student | Bài nộp của tôi |
| GET | `/api/assignments/:id/submissions` | Chủ khóa học, Admin | Tất cả bài nộp |
| PUT | `/api/submissions/:id/grade` | Chủ khóa học, Admin | Chấm điểm (`score`, `feedback`) |
| GET | `/api/submissions/mine` | Student | Bảng điểm của tôi |

## Lưu ý bảo mật

- `.env` và `node_modules` đã được loại trừ bằng `.gitignore` – **không push** lên GitHub.
- Mật khẩu được băm bằng bcrypt; token JWT hết hạn sau 7 ngày (cấu hình được).
- Upload giới hạn 10MB và chỉ nhận một số định dạng (pdf, doc(x), ppt(x), xls(x), txt, zip, rar, png, jpg).
- File upload được lưu tên ngẫu nhiên trong `server/uploads/` và phục vụ qua `/uploads/...`.
