import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import EmptyState from './EmptyState';
import Icon from './Icon';
import { errMsg, fileUrl, fmtDate } from '../utils';

const TYPE_META = {
  pdf: { label: 'Tài liệu', icon: 'file', color: 'red' },
  video: { label: 'Video', icon: 'video', color: 'amber' },
  reading: { label: 'Bài đọc', icon: 'book', color: '' },
};
const emptyForm = { title: '', type: 'pdf', url: '', content: '' };

export default function MaterialsTab({ courseId, canManage }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0); // reset ô chọn file
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/courses/${courseId}/materials`);
      setItems(data.materials);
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
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('type', form.type);
      if (form.type === 'video') fd.append('url', form.url);
      if (form.type === 'reading') fd.append('content', form.content);
      if (form.type === 'pdf' && file) fd.append('file', file);

      await api.post(`/courses/${courseId}/materials`, fd);
      setForm(emptyForm);
      setFile(null);
      setFileKey((k) => k + 1);
      toast.success('Đã đăng tải tài liệu');
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (m) => {
    if (!window.confirm(`Xóa tài liệu "${m.title}"?`)) return;
    try {
      await api.delete(`/materials/${m._id}`);
      setItems((list) => list.filter((x) => x._id !== m._id));
      toast.success('Đã xóa tài liệu');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}

      {canManage && (
        <div className="card">
          <h3><Icon name="upload" size={18} /> Đăng tải tài liệu</h3>
          <form onSubmit={onSubmit}>
            <div className="row">
              <label className="grow">Tiêu đề
                <input name="title" value={form.title} onChange={onChange} required />
              </label>
              <label>Loại
                <select name="type" value={form.type} onChange={onChange}>
                  <option value="pdf">File (PDF, Word, ...)</option>
                  <option value="video">Link video</option>
                  <option value="reading">Bài đọc</option>
                </select>
              </label>
            </div>

            {form.type === 'pdf' && (
              <label>File (tối đa 10MB)
                <input key={fileKey} type="file" onChange={(e) => setFile(e.target.files[0] || null)} required />
              </label>
            )}
            {form.type === 'video' && (
              <label>Đường dẫn video
                <input type="url" name="url" placeholder="https://..." value={form.url} onChange={onChange} required />
              </label>
            )}
            {form.type === 'reading' && (
              <label>Nội dung bài đọc
                <textarea name="content" rows={6} value={form.content} onChange={onChange} required />
              </label>
            )}

            <button className="btn" disabled={saving}>{saving ? 'Đang tải lên...' : 'Đăng tải'}</button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="skeleton" style={{ height: 90 }} />
      ) : items.length === 0 ? (
        <EmptyState icon="book" title="Chưa có tài liệu nào">
          {canManage ? 'Hãy đăng tải tài liệu đầu tiên cho sinh viên.' : 'Giảng viên chưa đăng tải tài liệu.'}
        </EmptyState>
      ) : (
        <div className="list">
          {items.map((m) => {
            const meta = TYPE_META[m.type];
            return (
              <div className="card list-item" key={m._id}>
                <div className={`item-ico ${meta.color}`}><Icon name={meta.icon} size={20} /></div>
                <div className="grow">
                  <strong className="item-title">{m.title}</strong>
                  <span className="badge">{meta.label}</span>
                  <div className="meta">Đăng lúc {fmtDate(m.createdAt)}</div>

                  {m.type === 'reading' && (
                    <details>
                      <summary>Đọc nội dung</summary>
                      <p className="reading">{m.content}</p>
                    </details>
                  )}
                </div>

                {m.type === 'pdf' && (
                  <a className="btn btn-sm btn-outline" href={fileUrl(m.filePath)} target="_blank" rel="noreferrer" download={m.fileName}>
                    <Icon name="download" size={15} /> {m.fileName}
                  </a>
                )}
                {m.type === 'video' && (
                  <a className="btn btn-sm btn-outline" href={m.url} target="_blank" rel="noreferrer">
                    <Icon name="play" size={15} /> Xem video
                  </a>
                )}
                {canManage && (
                  <button className="btn btn-sm btn-danger-outline btn-icon" onClick={() => remove(m)} aria-label="Xóa tài liệu">
                    <Icon name="trash" size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
