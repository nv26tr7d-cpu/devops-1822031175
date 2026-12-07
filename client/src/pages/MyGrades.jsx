import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { errMsg, fmtDate } from '../utils';

// Bảng điểm của sinh viên
export default function MyGrades() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/submissions/mine')
      .then((res) => setItems(res.data.submissions))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);

  const isGraded = (s) => s.score !== null && s.score !== undefined;
  const graded = items.filter(isGraded);
  const avg = graded.length
    ? Math.round((graded.reduce((sum, s) => sum + (s.score / (s.assignment.maxScore || 10)) * 100, 0) / graded.length))
    : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Điểm số của tôi</h1>
          <p className="sub">Tổng hợp các bài tập bạn đã nộp.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 160 }} />
      ) : items.length === 0 ? (
        <EmptyState icon="award" title="Bạn chưa nộp bài tập nào" action={<Link className="btn" to="/my-courses">Đến lớp học của tôi</Link>}>
          Hãy vào lớp học và nộp bài tập đầu tiên.
        </EmptyState>
      ) : (
        <>
          <div className="stats">
            <div className="card stat">
              <div className="stat-ico"><Icon name="upload" size={22} /></div>
              <div><b>{items.length}</b><span>Bài đã nộp</span></div>
            </div>
            <div className="card stat">
              <div className="stat-ico green"><Icon name="checkCircle" size={22} /></div>
              <div><b>{graded.length}</b><span>Bài đã chấm</span></div>
            </div>
            <div className="card stat">
              <div className="stat-ico cyan"><Icon name="award" size={22} /></div>
              <div><b>{avg === null ? '—' : `${avg}%`}</b><span>Điểm trung bình</span></div>
            </div>
          </div>

          <div className="card table-wrap">
            <table>
              <thead>
                <tr><th>Khóa học</th><th>Bài tập</th><th>Nộp lúc</th><th>Điểm</th><th>Nhận xét</th></tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s._id}>
                    <td>{s.courseTitle}</td>
                    <td><Link to={`/assignments/${s.assignment._id}`}>{s.assignment.title}</Link></td>
                    <td>
                      {fmtDate(s.updatedAt)}
                      {s.isLate && <span className="badge badge-red" style={{ marginLeft: 6 }}>Trễ</span>}
                    </td>
                    <td>
                      {isGraded(s)
                        ? <span className="badge badge-green">{s.score}/{s.assignment.maxScore}</span>
                        : <span className="badge badge-amber">Chờ chấm</span>}
                    </td>
                    <td>{s.feedback || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
