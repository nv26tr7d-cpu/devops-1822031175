import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { ROLE_LABEL, errMsg, fmtDate, initials } from '../utils';

const ROLE_BADGE = { admin: 'badge-red', teacher: 'badge-amber', student: 'badge-blue' };

// Admin: quản lý người dùng (khóa / mở khóa)
export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/users', { params: { q: q || undefined, role: role || undefined } });
      setUsers(data.users);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [q, role]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    api.get('/users/stats').then((res) => setStats(res.data.stats)).catch(() => {});
  }, []);

  const toggle = async (u) => {
    const action = u.isActive ? 'khóa' : 'mở khóa';
    if (!window.confirm(`Bạn muốn ${action} tài khoản ${u.email}?`)) return;
    try {
      const { data } = await api.patch(`/users/${u._id}/toggle-active`);
      setUsers((list) => list.map((x) => (x._id === u._id ? data.user : x)));
      toast.success(`Đã ${action} tài khoản ${u.name}`);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Quản lý người dùng</h1>
          <p className="sub">Khóa hoặc mở khóa tài khoản trong hệ thống.</p>
        </div>
      </div>

      {stats && (
        <div className="stats">
          <div className="card stat"><div className="stat-ico"><Icon name="user" size={22} /></div><div><b>{stats.students}</b><span>Sinh viên</span></div></div>
          <div className="card stat"><div className="stat-ico amber"><Icon name="cap" size={22} /></div><div><b>{stats.teachers}</b><span>Giảng viên</span></div></div>
          <div className="card stat"><div className="stat-ico green"><Icon name="book" size={22} /></div><div><b>{stats.courses}</b><span>Khóa học</span></div></div>
          <div className="card stat"><div className="stat-ico cyan"><Icon name="checkCircle" size={22} /></div><div><b>{stats.enrollments}</b><span>Lượt ghi danh</span></div></div>
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input placeholder="Tìm theo tên hoặc email..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tất cả vai trò</option>
          <option value="student">Sinh viên</option>
          <option value="teacher">Giảng viên</option>
          <option value="admin">Quản trị viên</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="skeleton" style={{ height: 200 }} />
      ) : users.length === 0 ? (
        <EmptyState icon="users" title="Không tìm thấy người dùng">Hãy thử từ khóa hoặc bộ lọc khác.</EmptyState>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr><th>Người dùng</th><th>Vai trò</th><th>Ngày tạo</th><th>Trạng thái</th><th></th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="user-cell">
                      <span className="avatar">{initials(u.name)}</span>
                      <div>{u.name}<div className="meta" style={{ margin: 0 }}>{u.email}</div></div>
                    </div>
                  </td>
                  <td><span className={`badge ${ROLE_BADGE[u.role]}`}>{ROLE_LABEL[u.role]}</span></td>
                  <td>{fmtDate(u.createdAt)}</td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                      {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td>
                    {u._id !== me._id && u.role !== 'admin' && (
                      <button className={`btn btn-sm ${u.isActive ? 'btn-danger-outline' : ''}`} onClick={() => toggle(u)}>
                        <Icon name={u.isActive ? 'lock' : 'unlock'} size={14} /> {u.isActive ? 'Khóa' : 'Mở khóa'}
                      </button>
                    )}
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
