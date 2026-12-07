import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import EmptyState from './EmptyState';
import Icon from './Icon';
import { dueInfo, errMsg, fmtDate } from '../utils';

const DUE_BADGE = { late: 'badge-red', soon: 'badge-amber', ok: 'badge-blue', none: 'badge-gray' };
const emptyForm = { title: '', description: '', dueDate: '', maxScore: 10 };

export default function AssignmentsTab({ courseId, canManage, isStudent }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/courses/${courseId}/assignments`);
      setItems(data.assignments);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => { load(); }, [load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post(`/courses/${courseId}/assignments`, {
        ...form,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : '',
        maxScore: Number(form.maxScore),
      });
      setForm(emptyForm);
      toast.success('Đã tạo bài tập');
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const statusOf = (a) => {
    const s = a.mySubmission;
    if (!s) return <span className="badge badge-gray">Chưa nộp</span>;
    if (s.score !== null && s.score !== undefined) {
      return <span className="badge badge-green"><Icon name="check" size={13} /> {s.score}/{a.maxScore}</span>;
    }
    return <span className="badge badge-blue">Đã nộp · chờ chấm</span>;
  };

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}

      {canManage && (
        <div className="card">
          <h3><Icon name="plus" size={18} /> Tạo bài tập mới</h3>
          <form onSubmit={onSubmit}>
            <label>Tên bài tập
              <input name="title" value={form.title} onChange={onChange} required />
            </label>
            <label>Mô tả / yêu cầu
              <textarea name="description" rows={4} value={form.description} onChange={onChange} />
            </label>
            <div className="row">
              <label className="grow">Hạn nộp
                <input type="datetime-local" name="dueDate" value={form.dueDate} onChange={onChange} />
              </label>
              <label>Điểm tối đa
                <input type="number" name="maxScore" min={1} step="0.5" value={form.maxScore} onChange={onChange} required />
              </label>
            </div>
            <button className="btn" disabled={saving}>{saving ? 'Đang lưu...' : 'Tạo bài tập'}</button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="skeleton" style={{ height: 90 }} />
      ) : items.length === 0 ? (
        <EmptyState icon="file" title="Chưa có bài tập nào">
          {canManage ? 'Tạo bài tập đầu tiên cho lớp.' : 'Giảng viên chưa giao bài tập.'}
        </EmptyState>
      ) : (
        <div className="list">
          {items.map((a) => {
            const d = dueInfo(a.dueDate);
            const done = isStudent && a.mySubmission;
            return (
              <div className="card list-item" key={a._id}>
                <div className={`item-ico ${done ? 'green' : d.state === 'late' ? 'red' : ''}`}>
                  <Icon name={done ? 'checkCircle' : 'file'} size={20} />
                </div>
                <div className="grow">
                  <Link to={`/assignments/${a._id}`} className="item-title"><strong>{a.title}</strong></Link>
                  <div className="meta">
                    <span className="ico"><Icon name="calendar" size={14} /> {fmtDate(a.dueDate)}</span>
                    <span>Điểm tối đa: {a.maxScore}</span>
                  </div>
                </div>
                {!done && a.dueDate && <span className={`badge ${DUE_BADGE[d.state]}`}>{d.text}</span>}
                {isStudent && statusOf(a)}
                <Link className="btn btn-sm btn-outline" to={`/assignments/${a._id}`}>
                  {canManage ? 'Chấm bài' : done ? 'Xem' : 'Làm bài'}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
