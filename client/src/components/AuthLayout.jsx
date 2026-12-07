import { Link } from 'react-router-dom';
import Icon from './Icon';

const FEATURES = [
  { icon: 'book', title: 'Khóa học & tài liệu', text: 'Giảng viên đăng tải PDF, video và bài đọc cho từng lớp.' },
  { icon: 'file', title: 'Bài tập & chấm điểm', text: 'Giao bài, nhận bài nộp và chấm điểm kèm nhận xét.' },
  { icon: 'barChart', title: 'Theo dõi tiến trình', text: 'Sinh viên xem điểm số và bài tập cần làm ngay trên bảng điều khiển.' },
];

// Khung 2 cột dùng chung cho trang Đăng nhập / Đăng ký
export default function AuthLayout({ children }) {
  return (
    <div className="auth-wrap">
      <aside className="auth-hero">
        <Link to="/" className="brand">
          <span className="brand-logo"><Icon name="cap" size={20} /></span>
          Lớp học Trực tuyến
        </Link>
        <h1>Học tập và giảng dạy, gọn trong một nền tảng.</h1>
        <p>Tạo khóa học, chia sẻ tài liệu, giao bài tập và theo dõi kết quả – mọi lúc, mọi nơi.</p>
        <ul className="feature-list">
          {FEATURES.map((f) => (
            <li key={f.title}>
              <span className="f-ico"><Icon name={f.icon} size={18} /></span>
              <div><b>{f.title}</b><span>{f.text}</span></div>
            </li>
          ))}
        </ul>
      </aside>
      <section className="auth-form-side">
        <div className="auth-box">{children}</div>
      </section>
    </div>
  );
}
