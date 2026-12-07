import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import Icon from '../components/Icon';
import { errMsg } from '../utils';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2>Tạo tài khoản</h2>
      <p className="muted">Chỉ mất vài giây để bắt đầu.</p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={onSubmit}>
        <label>Bạn là
          <div className="role-pick">
            <button type="button" className={form.role === 'student' ? 'active' : ''} onClick={() => setForm({ ...form, role: 'student' })}>
              <Icon name="user" size={17} /> Sinh viên
            </button>
            <button type="button" className={form.role === 'teacher' ? 'active' : ''} onClick={() => setForm({ ...form, role: 'teacher' })}>
              <Icon name="cap" size={17} /> Giảng viên
            </button>
          </div>
        </label>
        <label>Họ và tên
          <input name="name" value={form.name} onChange={onChange} required autoFocus />
        </label>
        <label>Email
          <input type="email" name="email" value={form.email} onChange={onChange} required />
        </label>
        <label>Mật khẩu
          <input type="password" name="password" value={form.password} onChange={onChange} minLength={6} required />
          <div className="hint">Tối thiểu 6 ký tự</div>
        </label>
        <button className="btn btn-block" disabled={loading}>
          {loading ? <><span className="spinner" /> Đang xử lý...</> : 'Đăng ký'}
        </button>
      </form>

      <p className="muted center">Đã có tài khoản? <Link to="/login"><strong>Đăng nhập</strong></Link></p>
    </AuthLayout>
  );
}
