import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { errMsg } from '../utils';

// Admin: quản lý danh mục khóa học
export default function AdminCategories() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState(null); // null: đang thêm mới

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/categories');
      setItems(data.categories);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const reset = () => {
    setForm({ name: '', description: '' });
    setEditId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api.put(`/categories/${editId}`, form);
      else await api.post('/categories', form);
      toast.success(editId ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục');
      reset();
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const startEdit = (c) => {
    setEditId(c._id);
    setForm({ name: c.name, description: c.description || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (c) => {
    if (!window.confirm(`Xóa danh mục "${c.name}"?`)) return;
    setError('');
    try {
      await api.delete(`/categories/${c._id}`);
      setItems((list) => list.filter((x) => x._id !== c._id));
      toast.success('Đã xóa danh mục');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Danh mục khóa học</h1>
          <p className="sub">Phân loại khóa học trên toàn hệ thống.</p>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <h3><Icon name={editId ? 'edit' : 'plus'} size={18} /> {editId ? 'Sửa danh mục' : 'Thêm danh mục'}</h3>
        <form onSubmit={onSubmit}>
          <div className="row">
            <label className="grow">Tên danh mục
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="grow">Mô tả
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
          </div>
          <div className="row">
            <button className="btn">{editId ? 'Cập nhật' : 'Thêm danh mục'}</button>
            {editId && <button type="button" className="btn btn-outline" onClick={reset}>Hủy</button>}
          </div>
        </form>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: 160 }} />
      ) : items.length === 0 ? (
        <EmptyState icon="tag" title="Chưa có danh mục nào">Thêm danh mục đầu tiên ở form phía trên.</EmptyState>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Tên</th><th>Mô tả</th><th></th></tr></thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{c.description || '—'}</td>
                  <td className="actions">
                    <button className="btn btn-sm btn-outline" onClick={() => startEdit(c)}><Icon name="edit" size={14} /> Sửa</button>
                    <button className="btn btn-sm btn-danger-outline" onClick={() => remove(c)}><Icon name="trash" size={14} /> Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
