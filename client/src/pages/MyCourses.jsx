import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CourseCard from '../components/CourseCard';
import EmptyState, { CardSkeletons } from '../components/EmptyState';
import Icon from '../components/Icon';
import { errMsg } from '../utils';

// teacher: lớp do mình tạo (CRUD) | student: lớp đã ghi danh | admin: tất cả
export default function MyCourses() {
  const { user } = useAuth();
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/courses/mine');
      setCourses(data.courses);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = async (c) => {
    if (!window.confirm(`Xóa khóa học "${c.title}"? Toàn bộ tài liệu, bài tập, bài nộp và ghi danh sẽ bị xóa.`)) return;
    try {
      await api.delete(`/courses/${c._id}`);
      setCourses((list) => list.filter((x) => x._id !== c._id));
      toast.success('Đã xóa khóa học');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const unenroll = async (c) => {
    if (!window.confirm(`Hủy ghi danh khóa học "${c.title}"?`)) return;
    try {
      await api.delete(`/courses/${c._id}/enroll`);
      setCourses((list) => list.filter((x) => x._id !== c._id));
      toast.success('Đã hủy ghi danh');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const staff = user.role !== 'student';
  const title = user.role === 'teacher' ? 'Lớp học của tôi' : user.role === 'admin' ? 'Tất cả khóa học' : 'Lớp học đã ghi danh';

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {!loading && <p className="sub">{courses.length} khóa học</p>}
        </div>
        {user.role === 'teacher' && (
          <Link className="btn" to="/courses/new"><Icon name="plus" size={17} /> Tạo khóa học</Link>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <CardSkeletons />
      ) : courses.length === 0 ? (
        staff ? (
          <EmptyState
            icon="book"
            title="Chưa có khóa học nào"
            action={user.role === 'teacher' && <Link className="btn" to="/courses/new"><Icon name="plus" size={17} /> Tạo khóa học</Link>}
          />
        ) : (
          <EmptyState icon="compass" title="Bạn chưa ghi danh khóa học nào" action={<Link className="btn" to="/explore">Khám phá lớp học</Link>}>
            Hãy chọn một lớp đang mở để bắt đầu học.
          </EmptyState>
        )
      ) : (
        <div className="grid">
          {courses.map((c) => (
            <CourseCard
              key={c._id}
              course={c}
              actions={
                staff ? (
                  <>
                    <Link className="btn btn-sm" to={`/courses/${c._id}`}>Quản lý</Link>
                    <Link className="btn btn-sm btn-outline" to={`/courses/${c._id}/edit`}><Icon name="edit" size={14} /> Sửa</Link>
                    <button className="btn btn-sm btn-danger-outline" onClick={() => remove(c)}><Icon name="trash" size={14} /> Xóa</button>
                  </>
                ) : (
                  <>
                    <Link className="btn btn-sm" to={`/courses/${c._id}`}>Vào học</Link>
                    <button className="btn btn-sm btn-outline" onClick={() => unenroll(c)}>Hủy ghi danh</button>
                  </>
                )
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
