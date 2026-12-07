import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import EmptyState, { CardSkeletons } from '../components/EmptyState';
import Icon from '../components/Icon';
import { dueInfo, errMsg, fmtDate } from '../utils';

const DUE_BADGE = { late: 'badge-red', soon: 'badge-amber', ok: 'badge-blue', none: 'badge-gray' };
const time = (a) => (a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER);

function Stat({ icon, color = '', value, label }) {
  return (
    <div className="card stat">
      <div className={`stat-ico ${color}`}><Icon name={icon} size={22} /></div>
      <div><b>{value}</b><span>{label}</span></div>
    </div>
  );
}

// ---------- Tải dữ liệu theo vai trò ----------
async function loadStudent() {
  const [c, s] = await Promise.all([api.get('/courses/mine'), api.get('/submissions/mine')]);
  const courses = c.data.courses;
  const submissions = s.data.submissions;

  const lists = await Promise.all(
    courses.slice(0, 10).map((course) =>
      api
        .get(`/courses/${course._id}/assignments`)
        .then((r) => r.data.assignments.map((a) => ({ ...a, courseTitle: course.title })))
        .catch(() => [])
    )
  );
  const todo = lists.flat().filter((a) => !a.mySubmission).sort((a, b) => time(a) - time(b));
  const graded = submissions.filter((x) => x.score !== null && x.score !== undefined);
  const avg = graded.length
    ? Math.round((graded.reduce((sum, x) => sum + (x.score / (x.assignment.maxScore || 10)) * 100, 0) / graded.length))
    : null;

  return { courses, todo, graded, avg };
}

async function loadTeacher() {
  const { data } = await api.get('/courses/mine');
  const courses = data.courses;
  return {
    courses,
    open: courses.filter((c) => c.isOpen).length,
    students: courses.reduce((sum, c) => sum + (c.studentCount || 0), 0),
  };
}

async function loadAdmin() {
  const [st, c] = await Promise.all([api.get('/users/stats'), api.get('/courses/mine')]);
  return { stats: st.data.stats, courses: c.data.courses };
}

export default function Dashboard() {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, error: '', data: null });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const loader = user.role === 'student' ? loadStudent : user.role === 'teacher' ? loadTeacher : loadAdmin;
        const data = await loader();
        if (alive) setState({ loading: false, error: '', data });
      } catch (err) {
        if (alive) setState({ loading: false, error: errMsg(err), data: null });
      }
    })();
    return () => { alive = false; };
  }, [user.role]);

  const { loading, error, data } = state;
  const firstName = user.name.trim().split(/\s+/).slice(-1)[0];

  // ----- Hero theo vai trò -----
  let heroText = '';
  let heroActions = null;
  if (user.role === 'student') {
    heroText = data
      ? data.todo.length > 0
        ? `Bạn đang có ${data.todo.length} bài tập chưa nộp. Cố lên nhé!`
        : 'Bạn đã nộp hết bài tập. Tuyệt vời!'
      : 'Theo dõi lớp học, bài tập và điểm số của bạn tại đây.';
    heroActions = (
      <>
        <Link className="btn" to="/explore"><Icon name="compass" size={17} /> Khám phá lớp học</Link>
        <Link className="btn btn-ghost" to="/grades"><Icon name="award" size={17} /> Xem điểm số</Link>
      </>
    );
  } else if (user.role === 'teacher') {
    heroText = 'Quản lý khóa học, đăng tải tài liệu và chấm bài cho sinh viên của bạn.';
    heroActions = (
      <>
        <Link className="btn" to="/courses/new"><Icon name="plus" size={17} /> Tạo khóa học</Link>
        <Link className="btn btn-ghost" to="/my-courses"><Icon name="book" size={17} /> Lớp của tôi</Link>
      </>
    );
  } else {
    heroText = 'Toàn cảnh hệ thống: người dùng, khóa học và lượt ghi danh.';
    heroActions = (
      <>
        <Link className="btn" to="/admin/users"><Icon name="users" size={17} /> Quản lý người dùng</Link>
        <Link className="btn btn-ghost" to="/admin/categories"><Icon name="tag" size={17} /> Danh mục</Link>
      </>
    );
  }

  return (
    <>
      <section className="hero">
        <h1>Xin chào, {firstName}! 👋</h1>
        <p>{heroText}</p>
        <div className="hero-actions">{heroActions}</div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <CardSkeletons count={3} />}

      {/* ===== SINH VIÊN ===== */}
      {data && user.role === 'student' && (
        <>
          <div className="stats">
            <Stat icon="book" value={data.courses.length} label="Lớp đã ghi danh" />
            <Stat icon="file" color="amber" value={data.todo.length} label="Bài chưa nộp" />
            <Stat icon="checkCircle" color="green" value={data.graded.length} label="Bài đã chấm" />
            <Stat icon="award" color="cyan" value={data.avg === null ? '—' : `${data.avg}%`} label="Điểm trung bình" />
          </div>

          <div className="two-col">
            <div>
              <div className="section-title" style={{ marginTop: 0 }}><h2>Bài tập cần làm</h2></div>
              {data.todo.length === 0 ? (
                <EmptyState icon="checkCircle" title="Không có bài tập tồn đọng">Khi giảng viên giao bài mới, bài sẽ hiện ở đây.</EmptyState>
              ) : (
                data.todo.slice(0, 5).map((a) => {
                  const d = dueInfo(a.dueDate);
                  return (
                    <div className="card list-item" key={a._id}>
                      <div className={`item-ico ${d.state === 'late' ? 'red' : d.state === 'soon' ? 'amber' : ''}`}><Icon name="file" size={20} /></div>
                      <div className="grow">
                        <Link to={`/assignments/${a._id}`} className="item-title"><strong>{a.title}</strong></Link>
                        <div className="meta">{a.courseTitle} · Hạn: {fmtDate(a.dueDate)}</div>
                      </div>
                      <span className={`badge ${DUE_BADGE[d.state]}`}>{d.text}</span>
                    </div>
                  );
                })
              )}
            </div>

            <div>
              <div className="section-title" style={{ marginTop: 0 }}><h2>Điểm gần đây</h2></div>
              {data.graded.length === 0 ? (
                <EmptyState icon="award" title="Chưa có điểm">Điểm sẽ xuất hiện sau khi giảng viên chấm bài.</EmptyState>
              ) : (
                <div className="card">
                  {data.graded.slice(0, 4).map((g) => {
                    const pct = Math.round((g.score / (g.assignment.maxScore || 10)) * 100);
                    return (
                      <div key={g._id} style={{ marginBottom: '.9rem' }}>
                        <div className="row between" style={{ marginBottom: 4 }}>
                          <Link to={`/assignments/${g.assignment._id}`}>{g.assignment.title}</Link>
                          <strong>{g.score}/{g.assignment.maxScore}</strong>
                        </div>
                        <div className="progress"><span style={{ width: `${pct}%` }} /></div>
                      </div>
                    );
                  })}
                  <Link to="/grades">Xem tất cả điểm →</Link>
                </div>
              )}
            </div>
          </div>

          <div className="section-title">
            <h2>Lớp học của tôi</h2>
            {data.courses.length > 0 && <Link to="/my-courses">Xem tất cả →</Link>}
          </div>
          {data.courses.length === 0 ? (
            <EmptyState icon="compass" title="Bạn chưa ghi danh lớp nào" action={<Link className="btn" to="/explore">Khám phá lớp học</Link>}>
              Hãy chọn một lớp đang mở để bắt đầu học.
            </EmptyState>
          ) : (
            <div className="grid">
              {data.courses.slice(0, 3).map((c) => (
                <CourseCard key={c._id} course={c} actions={<Link className="btn btn-sm" to={`/courses/${c._id}`}>Vào học</Link>} />
              ))}
            </div>
          )}
        </>
      )}

      {/* ===== GIẢNG VIÊN ===== */}
      {data && user.role === 'teacher' && (
        <>
          <div className="stats">
            <Stat icon="book" value={data.courses.length} label="Khóa học của tôi" />
            <Stat icon="unlock" color="green" value={data.open} label="Đang mở ghi danh" />
            <Stat icon="users" color="cyan" value={data.students} label="Tổng lượt ghi danh" />
          </div>

          <div className="section-title" style={{ marginTop: 0 }}>
            <h2>Khóa học gần đây</h2>
            {data.courses.length > 0 && <Link to="/my-courses">Xem tất cả →</Link>}
          </div>
          {data.courses.length === 0 ? (
            <EmptyState icon="book" title="Bạn chưa có khóa học nào" action={<Link className="btn" to="/courses/new"><Icon name="plus" size={17} /> Tạo khóa học đầu tiên</Link>}>
              Tạo khóa học rồi đăng tải tài liệu và giao bài tập cho sinh viên.
            </EmptyState>
          ) : (
            <div className="grid">
              {data.courses.slice(0, 6).map((c) => (
                <CourseCard key={c._id} course={c} actions={<Link className="btn btn-sm" to={`/courses/${c._id}`}>Quản lý</Link>} />
              ))}
            </div>
          )}
        </>
      )}

      {/* ===== ADMIN ===== */}
      {data && user.role === 'admin' && (
        <>
          <div className="stats">
            <Stat icon="user" value={data.stats.students} label="Sinh viên" />
            <Stat icon="cap" color="amber" value={data.stats.teachers} label="Giảng viên" />
            <Stat icon="book" color="green" value={data.stats.courses} label="Khóa học" />
            <Stat icon="checkCircle" color="cyan" value={data.stats.enrollments} label="Lượt ghi danh" />
          </div>

          <div className="section-title" style={{ marginTop: 0 }}>
            <h2>Khóa học mới nhất</h2>
            <Link to="/my-courses">Xem tất cả →</Link>
          </div>
          {data.courses.length === 0 ? (
            <EmptyState icon="book" title="Chưa có khóa học nào" />
          ) : (
            <div className="grid">
              {data.courses.slice(0, 3).map((c) => (
                <CourseCard key={c._id} course={c} actions={<Link className="btn btn-sm" to={`/courses/${c._id}`}>Xem</Link>} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
