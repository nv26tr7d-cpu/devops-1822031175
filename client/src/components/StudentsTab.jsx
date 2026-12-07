import { useEffect, useState } from 'react';
import api from '../api/axios';
import EmptyState from './EmptyState';
import { errMsg, fmtDate, initials } from '../utils';

// Danh sách sinh viên đã ghi danh (giảng viên)
export default function StudentsTab({ courseId }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/courses/${courseId}/students`)
      .then((res) => setStudents(res.data.students))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [courseId]);

  if (loading) return <div className="skeleton" style={{ height: 90 }} />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (students.length === 0) {
    return <EmptyState icon="users" title="Chưa có sinh viên ghi danh">Sinh viên sẽ xuất hiện ở đây sau khi ghi danh vào lớp.</EmptyState>;
  }

  return (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr><th>#</th><th>Sinh viên</th><th>Email</th><th>Ngày ghi danh</th></tr>
        </thead>
        <tbody>
          {students.map((s, i) => (
            <tr key={s._id}>
              <td>{i + 1}</td>
              <td>
                <div className="user-cell"><span className="avatar">{initials(s.name)}</span>{s.name}</div>
              </td>
              <td>{s.email}</td>
              <td>{fmtDate(s.enrolledAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
