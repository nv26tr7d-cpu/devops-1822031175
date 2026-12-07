import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CourseCard from '../components/CourseCard';
import EmptyState, { CardSkeletons } from '../components/EmptyState';
import Icon from '../components/Icon';
import { errMsg } from '../utils';

// Khám phá: các lớp học đang mở + ghi danh (sinh viên)
export default function Home() {
  const { user } = useAuth();
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/courses', { params: { q: q || undefined, category: category || undefined } });
      setCourses(data.courses);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [q, category]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  // debounce tìm kiếm
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const enroll = async (c) => {
    setBusyId(c._id);
    try {
      await api.post(`/courses/${c._id}/enroll`);
      toast.success(`Đã ghi danh "${c.title}"`);
      await load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Khám phá lớp học</h1>
          <p className="sub">Tìm và ghi danh các lớp đang mở.</p>
        </div>
        {!loading && <span className="badge">{courses.length} lớp học</span>}
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input placeholder="Tìm theo tên khóa học..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <CardSkeletons />
      ) : courses.length === 0 ? (
        <EmptyState icon="search" title="Không tìm thấy khóa học">Hãy thử từ khóa hoặc danh mục khác.</EmptyState>
      ) : (
        <div className="grid">
          {courses.map((c) => (
            <CourseCard
              key={c._id}
              course={c}
              actions={
                user.role === 'student' &&
                (c.enrolled ? (
                  <span className="badge badge-green"><Icon name="check" size={13} /> Đã ghi danh</span>
                ) : (
                  <button className="btn btn-sm" disabled={busyId === c._id} onClick={() => enroll(c)}>
                    {busyId === c._id ? 'Đang xử lý...' : 'Ghi danh'}
                  </button>
                ))
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
