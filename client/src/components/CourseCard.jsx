import { Link } from 'react-router-dom';
import Icon from './Icon';
import { coverLetter, coverStyle } from '../utils';

// actions: các nút thêm ở cuối thẻ (ghi danh, sửa, xóa...)
export default function CourseCard({ course, actions }) {
  return (
    <div className="card course-card">
      <div className="cover" style={coverStyle(course.title)} data-letter={coverLetter(course.title)}>
        <div className="badges">
          {course.category?.name && <span className="badge">{course.category.name}</span>}
          <span className={`badge ${course.isOpen ? 'badge-green' : 'badge-gray'}`}>
            {course.isOpen ? 'Đang mở' : 'Đã đóng'}
          </span>
        </div>
      </div>
      <div className="course-body">
        <h3><Link to={`/courses/${course._id}`}>{course.title}</Link></h3>
        <p className="muted clamp">{course.description || 'Chưa có mô tả'}</p>
        <div className="meta">
          <span className="ico"><Icon name="user" size={15} /> {course.teacher?.name || '—'}</span>
          <span className="ico"><Icon name="users" size={15} /> {course.studentCount ?? 0} sinh viên</span>
        </div>
        {actions && <div className="card-actions">{actions}</div>}
      </div>
    </div>
  );
}
