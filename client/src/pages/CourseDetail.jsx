import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import MaterialsTab from '../components/MaterialsTab';
import AssignmentsTab from '../components/AssignmentsTab';
import StudentsTab from '../components/StudentsTab';
import Icon from '../components/Icon';
import { coverLetter, coverStyle, errMsg } from '../utils';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [course, setCourse] = useState(null);
  const [tab, setTab] = useState('materials');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/courses/${id}`);
      setCourse(data.course);
    } catch (err) {
      setError(errMsg(err));
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const enroll = async () => {
    setBusy(true);
    try {
      await api.post(`/courses/${id}/enroll`);
      toast.success('Ghi danh thành công! Chúc bạn học tốt.');
      await load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (error && !course) return <div className="alert alert-error">{error}</div>;
  if (!course) return <div className="skeleton" style={{ height: 240 }} />;

  const canManage = course.isOwner;
  const canView = canManage || course.enrolled;

  return (
    <>
      <p style={{ marginTop: 0 }}>
        <Link to={user.role === 'student' ? '/explore' : '/my-courses'} className="meta" style={{ display: 'inline-flex', gap: 6 }}>
          <Icon name="arrowLeft" size={16} /> Quay lại
        </Link>
      </p>

      <div className="card course-head">
        <div className="cover cover-lg" style={coverStyle(course.title)} data-letter={coverLetter(course.title)}>
          <div className="badges">
            {course.category?.name && <span className="badge">{course.category.name}</span>}
            <span className={`badge ${course.isOpen ? 'badge-green' : 'badge-gray'}`}>
              {course.isOpen ? 'Đang mở ghi danh' : 'Đã đóng ghi danh'}
            </span>
          </div>
        </div>
        <div className="course-head-body">
          <h1>{course.title}</h1>
          <p className="reading">{course.description || 'Chưa có mô tả.'}</p>
          <div className="meta">
            <span className="ico"><Icon name="user" size={15} /> {course.teacher?.name}</span>
            <span className="ico"><Icon name="users" size={15} /> {course.studentCount} sinh viên</span>
          </div>
          <div className="row center-y" style={{ marginTop: '.8rem' }}>
            {canManage && (
              <Link className="btn btn-sm btn-outline" to={`/courses/${course._id}/edit`}><Icon name="edit" size={14} /> Sửa khóa học</Link>
            )}
            {user.role === 'student' && !course.enrolled && course.isOpen && (
              <button className="btn" onClick={enroll} disabled={busy}>{busy ? 'Đang xử lý...' : 'Ghi danh khóa học'}</button>
            )}
            {user.role === 'student' && course.enrolled && (
              <span className="badge badge-green"><Icon name="check" size={13} /> Bạn đã ghi danh</span>
            )}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {!canView ? (
        <div className="card empty">
          <div className="empty-ico"><Icon name="lock" size={28} /></div>
          <h3>Nội dung dành cho sinh viên đã ghi danh</h3>
          <p>
            {user.role === 'student'
              ? 'Hãy ghi danh để xem tài liệu và bài tập của khóa học này.'
              : 'Bạn không có quyền xem nội dung khóa học này.'}
          </p>
        </div>
      ) : (
        <>
          <div className="tabs">
            <button className={tab === 'materials' ? 'active' : ''} onClick={() => setTab('materials')}>
              <Icon name="book" size={17} /> Tài liệu
            </button>
            <button className={tab === 'assignments' ? 'active' : ''} onClick={() => setTab('assignments')}>
              <Icon name="file" size={17} /> Bài tập
            </button>
            {canManage && (
              <button className={tab === 'students' ? 'active' : ''} onClick={() => setTab('students')}>
                <Icon name="users" size={17} /> Sinh viên
              </button>
            )}
          </div>

          {tab === 'materials' && <MaterialsTab courseId={course._id} canManage={canManage} />}
          {tab === 'assignments' && (
            <AssignmentsTab courseId={course._id} canManage={canManage} isStudent={user.role === 'student'} />
          )}
          {tab === 'students' && canManage && <StudentsTab courseId={course._id} />}
        </>
      )}
    </>
  );
}
