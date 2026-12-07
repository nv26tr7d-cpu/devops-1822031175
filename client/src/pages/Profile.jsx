import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Icon from '../components/Icon';
import { ROLE_LABEL, errMsg, fmtDate, initials } from '../utils';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingName(true);
    try {
      const { data } = await api.put('/auth/me', { name });
      updateUser(data.user);
      toast.success('Đã cập nhật hồ sơ');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSavingName(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pw.newPassword.length < 6) return setPwError('Mật khẩu mới tối thiểu 6 ký tự');
    if (pw.newPassword !== pw.confirm) return setPwError('Mật khẩu nhập lại không khớp');

    setSavingPw(true);
    try {
      await api.put('/auth/password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Đã đổi mật khẩu');
    } catch (err) {
      setPwError(errMsg(err));
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <>
      <div className="page-head"><h1>Hồ sơ cá nhân</h1></div>

      <div className="two-col">
        <div className="card">
          <div className="profile-head">
            <span className="avatar avatar-lg">{initials(user.name)}</span>
            <div>
              <h2>{user.name}</h2>
              <span className="badge">{ROLE_LABEL[user.role]}</span>
              <div className="meta">Tham gia từ {fmtDate(user.createdAt)}</div>
            </div>
          </div>

          <form onSubmit={saveProfile}>
            <label>Họ và tên
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
            </label>
            <label>Email
              <input value={user.email} disabled />
              <div className="hint">Email dùng để đăng nhập và không thể thay đổi.</div>
            </label>
            <button className="btn" disabled={savingName || name.trim() === user.name}>
              <Icon name="save" size={17} /> {savingName ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </form>
        </div>

        <div className="card">
          <h3><Icon name="lock" size={18} /> Đổi mật khẩu</h3>
          {pwError && <div className="alert alert-error">{pwError}</div>}
          <form onSubmit={changePassword}>
            <label>Mật khẩu hiện tại
              <input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
            </label>
            <label>Mật khẩu mới
              <input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} minLength={6} required />
            </label>
            <label>Nhập lại mật khẩu mới
              <input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
            </label>
            <button className="btn" disabled={savingPw}>{savingPw ? 'Đang xử lý...' : 'Đổi mật khẩu'}</button>
          </form>
        </div>
      </div>
    </>
  );
}
