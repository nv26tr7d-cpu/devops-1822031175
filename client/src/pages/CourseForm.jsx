import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Icon from '../components/Icon';
import { errMsg } from '../utils';

// Tạo mới / chỉnh sửa khóa học (teacher, admin)
export default function CourseForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ title: '', description: '', category: '', isOpen: true });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!editing) return;
    api
      .get(`/courses/${id}`)
      .then(({ data }) => {
        const c = data.course;
        if (!c.isOwner) return navigate('/my-courses', { replace: true });
        setForm({
          title: c.title,
          description: c.description || '',
          category: c.category?._id || '',
          isOpen: c.isOpen,
        });
      })
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [id, editing, navigate]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const { data } = editing ? await api.put(`/courses/${id}`, form) : await api.post('/courses', form);
      toast.success(editing ? 'Đã cập nhật khóa học' : 'Đã tạo khóa học');
      navigate(`/courses/${data.course._id}`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="skeleton narrow" style={{ height: 300 }} />;

  return (
    <div className="card narrow">
      <h2>{editing ? 'Chỉnh sửa khóa học' : 'Tạo khóa học mới'}</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={onSubmit}>
        <label>Tên khóa học
          <input name="title" value={form.title} onChange={onChange} required maxLength={150} />
        </label>
        <label>Mô tả
          <textarea name="description" rows={5} value={form.description} onChange={onChange} />
        </label>
        <label>Danh mục
          <select name="category" value={form.category} onChange={onChange}>
            <option value="">— Chưa phân loại —</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </label>
        <label className="checkbox">
          <input type="checkbox" name="isOpen" checked={form.isOpen} onChange={onChange} />
          Đang mở ghi danh
        </label>
        <div className="row" style={{ marginTop: '.5rem' }}>
          <button className="btn" disabled={saving}>
            <Icon name="save" size={17} /> {saving ? 'Đang lưu...' : 'Lưu khóa học'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Hủy</button>
        </div>
      </form>
    </div>
  );
}
