import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { errMsg } from '../utils';

const DEMO = [
  { label: 'Admin', email: 'admin@example.com', password: 'admin123' },
  { label: 'Giảng viên', email: 'teacher@example.com', password: 'teacher123' },
  { label: 'Sinh viên', email: 'student@example.com', password: 'student123' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2>Chào mừng trở lại 👋</h2>
      <p className="muted">Đăng nhập để tiếp tục học tập và giảng dạy.</p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={onSubmit}>
        <label>Email
          <input type="email" name="email" placeholder="ban@example.com" value={form.email} onChange={onChange} required autoFocus />
        </label>
        <label>Mật khẩu
          <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={onChange} required />
        </label>
        <button className="btn btn-block" disabled={loading}>
          {loading ? <><span className="spinner" /> Đang đăng nhập...</> : 'Đăng nhập'}
        </button>
      </form>

      <p className="muted center">Chưa có tài khoản? <Link to="/register"><strong>Đăng ký ngay</strong></Link></p>

      <div className="demo-box">
        Dùng thử nhanh (sau khi chạy <code>npm run seed</code>):{' '}
        {DEMO.map((d, i) => (
          <span key={d.label}>
            {i > 0 && ' · '}
            <button type="button" onClick={() => setForm({ email: d.email, password: d.password })}>{d.label}</button>
          </span>
        ))}
      </div>
    </AuthLayout>
  );
}
