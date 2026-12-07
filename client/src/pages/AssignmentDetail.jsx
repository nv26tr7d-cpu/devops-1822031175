import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { dueInfo, errMsg, fileUrl, fmtDate, initials, toInputDateTime } from '../utils';

const DUE_BADGE = { late: 'badge-red', soon: 'badge-amber', ok: 'badge-blue', none: 'badge-gray' };

// ---------- Giảng viên: một dòng chấm điểm ----------
function GradeRow({ submission, maxScore, onSaved }) {
  const toast = useToast();
  const [score, setScore] = useState(submission.score ?? '');
  const [feedback, setFeedback] = useState(submission.feedback || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/submissions/${submission._id}/grade`, { score, feedback });
      onSaved(data.submission);
      toast.success(`Đã lưu điểm cho ${submission.student?.name}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card submission">
      <div className="row between">
        <div className="user-cell">
          <span className="avatar">{initials(submission.student?.name)}</span>
          <div>
            <strong>{submission.student?.name}</strong> <span className="muted">({submission.student?.email})</span>
            <div className="meta">
              Nộp lúc {fmtDate(submission.updatedAt)}
              {submission.isLate && <span className="badge badge-red">Nộp trễ</span>}
            </div>
          </div>
        </div>
        {submission.gradedAt
          ? <span className="badge badge-green"><Icon name="check" size={13} /> Đã chấm</span>
          : <span className="badge badge-amber">Chờ chấm</span>}
      </div>

      {submission.text && <p className="reading">{submission.text}</p>}
      {submission.filePath && (
        <a className="btn btn-sm btn-outline" href={fileUrl(submission.filePath)} target="_blank" rel="noreferrer" download={submission.fileName}>
          <Icon name="download" size={15} /> {submission.fileName}
        </a>
      )}

      <div className="row grade-form">
        <label>Điểm (/{maxScore})
          <input type="number" min={0} max={maxScore} step="0.25" value={score} onChange={(e) => setScore(e.target.value)} />
        </label>
        <label className="grow">Nhận xét
          <input value={feedback} onChange={(e) => setFeedback(e.target.value)} />
        </label>
        <button className="btn" style={{ marginBottom: '.8rem' }} onClick={save} disabled={saving || score === ''}>
          {saving ? '...' : 'Lưu điểm'}
        </button>
      </div>
    </div>
  );
}

// ---------- Sinh viên: nộp bài ----------
function StudentSubmit({ assignment }) {
  const toast = useToast();
  const [submission, setSubmission] = useState(null);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/assignments/${assignment._id}/submissions/me`);
      setSubmission(data.submission);
      setText(data.submission?.text || '');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [assignment._id]);

  useEffect(() => { load(); }, [load]);

  const graded = submission && submission.score !== null && submission.score !== undefined;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('text', text);
      if (file) fd.append('file', file);
      await api.post(`/assignments/${assignment._id}/submissions`, fd);
      setFile(null);
      setFileKey((k) => k + 1);
      toast.success('Nộp bài thành công!');
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="skeleton" style={{ height: 120 }} />;

  const pct = graded ? Math.round((submission.score / assignment.maxScore) * 100) : 0;

  return (
    <>
      {graded && (
        <div className="card result">
          <h3><Icon name="award" size={18} /> Kết quả của bạn</h3>
          <p className="score">{submission.score} / {assignment.maxScore}</p>
          <div className="progress" style={{ margin: '.5rem 0 .8rem' }}><span style={{ width: `${pct}%` }} /></div>
          {submission.feedback && <p><strong>Nhận xét của giảng viên:</strong> {submission.feedback}</p>}
          <p className="meta">Chấm lúc {fmtDate(submission.gradedAt)}</p>
        </div>
      )}

      <div className="card">
        <h3><Icon name="upload" size={18} /> {submission ? 'Bài nộp của bạn' : 'Nộp bài'}</h3>
        {submission && (
          <div className="meta">
            Nộp lúc {fmtDate(submission.updatedAt)}
            {submission.isLate && <span className="badge badge-red">Nộp trễ</span>}
          </div>
        )}
        {error && <div className="alert alert-error">{error}</div>}

        {graded ? (
          <>
            {submission.text && <p className="reading">{submission.text}</p>}
            {submission.filePath && (
              <a className="btn btn-sm btn-outline" href={fileUrl(submission.filePath)} target="_blank" rel="noreferrer">
                <Icon name="download" size={15} /> {submission.fileName}
              </a>
            )}
            <p className="muted">Bài đã được chấm điểm nên không thể nộp lại.</p>
          </>
        ) : (
          <form onSubmit={onSubmit}>
            <label>Nội dung (tùy chọn nếu có đính kèm file)
              <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} />
            </label>
            <label>File đính kèm (tối đa 10MB)
              <input key={fileKey} type="file" onChange={(e) => setFile(e.target.files[0] || null)} />
            </label>
            {submission?.filePath && !file && (
              <p className="meta">
                File hiện tại: <a href={fileUrl(submission.filePath)} target="_blank" rel="noreferrer">{submission.fileName}</a> (chọn file mới để thay thế)
              </p>
            )}
            <button className="btn" disabled={saving}>
              {saving ? 'Đang nộp...' : submission ? 'Cập nhật bài nộp' : 'Nộp bài'}
            </button>
          </form>
        )}
      </div>
    </>
  );
}

// ---------- Giảng viên: danh sách bài nộp ----------
function TeacherSubmissions({ assignment }) {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/assignments/${assignment._id}/submissions`)
      .then((res) => setSubs(res.data.submissions))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [assignment._id]);

  const replace = (updated) =>
    setSubs((list) => list.map((s) => (s._id === updated._id ? { ...s, ...updated } : s)));

  if (loading) return <div className="skeleton" style={{ height: 120 }} />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const graded = subs.filter((s) => s.gradedAt).length;

  return (
    <>
      <div className="section-title" style={{ marginTop: 0 }}>
        <h2>Bài nộp ({subs.length})</h2>
        {subs.length > 0 && <span className="badge badge-green">Đã chấm {graded}/{subs.length}</span>}
      </div>
      {subs.length === 0 && <EmptyState icon="inbox" title="Chưa có bài nộp">Chưa có sinh viên nào nộp bài.</EmptyState>}
      {subs.map((s) => (
        <GradeRow key={s._id} submission={s} maxScore={assignment.maxScore} onSaved={replace} />
      ))}
    </>
  );
}

// ---------- Giảng viên: form sửa bài tập ----------
function EditForm({ assignment, onCancel, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    title: assignment.title,
    description: assignment.description || '',
    dueDate: toInputDateTime(assignment.dueDate),
    maxScore: assignment.maxScore,
  });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/assignments/${assignment._id}`, {
        ...form,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : '',
        maxScore: Number(form.maxScore),
      });
      toast.success('Đã cập nhật bài tập');
      onSaved(data.assignment);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <label>Tên bài tập
        <input name="title" value={form.title} onChange={onChange} required />
      </label>
      <label>Mô tả / yêu cầu
        <textarea name="description" rows={5} value={form.description} onChange={onChange} />
      </label>
      <div className="row">
        <label className="grow">Hạn nộp
          <input type="datetime-local" name="dueDate" value={form.dueDate} onChange={onChange} />
        </label>
        <label>Điểm tối đa
          <input type="number" name="maxScore" min={1} step="0.5" value={form.maxScore} onChange={onChange} required />
        </label>
      </div>
      <div className="row">
        <button className="btn" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Hủy</button>
      </div>
    </form>
  );
}

export default function AssignmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [assignment, setAssignment] = useState(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/assignments/${id}`)
      .then((res) => setAssignment(res.data.assignment))
      .catch((err) => setError(errMsg(err)));
  }, [id]);

  const remove = async () => {
    if (!window.confirm('Xóa bài tập này cùng toàn bộ bài nộp?')) return;
    try {
      await api.delete(`/assignments/${id}`);
      toast.success('Đã xóa bài tập');
      navigate(`/courses/${assignment.course._id}`);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  // Sau khi sửa: giữ lại thông tin khóa học và quyền sở hữu đã có
  const onEdited = (updated) => {
    setAssignment((prev) => ({ ...prev, ...updated, course: prev.course, isOwner: prev.isOwner }));
    setEditing(false);
  };

  if (error && !assignment) return <div className="alert alert-error">{error}</div>;
  if (!assignment) return <div className="skeleton" style={{ height: 200 }} />;

  const d = dueInfo(assignment.dueDate);

  return (
    <>
      <p style={{ marginTop: 0 }}>
        <Link to={`/courses/${assignment.course._id}`} className="meta" style={{ display: 'inline-flex', gap: 6 }}>
          <Icon name="arrowLeft" size={16} /> {assignment.course.title}
        </Link>
      </p>

      <div className="card">
        {editing ? (
          <>
            <h3><Icon name="edit" size={18} /> Sửa bài tập</h3>
            <EditForm assignment={assignment} onCancel={() => setEditing(false)} onSaved={onEdited} />
          </>
        ) : (
          <>
            <div className="row between">
              <h1>{assignment.title}</h1>
              {assignment.isOwner && (
                <div className="row">
                  <button className="btn btn-sm btn-outline" onClick={() => setEditing(true)}><Icon name="edit" size={14} /> Sửa</button>
                  <button className="btn btn-sm btn-danger-outline" onClick={remove}><Icon name="trash" size={14} /> Xóa</button>
                </div>
              )}
            </div>
            <div className="meta">
              <span className="ico"><Icon name="calendar" size={15} /> Hạn nộp: {fmtDate(assignment.dueDate)}</span>
              {assignment.dueDate && <span className={`badge ${DUE_BADGE[d.state]}`}>{d.text}</span>}
              <span className="ico"><Icon name="award" size={15} /> Điểm tối đa: {assignment.maxScore}</span>
            </div>
            <p className="reading">{assignment.description || 'Không có mô tả.'}</p>
          </>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {assignment.isOwner ? <TeacherSubmissions assignment={assignment} /> : <StudentSubmit assignment={assignment} />}
    </>
  );
}
