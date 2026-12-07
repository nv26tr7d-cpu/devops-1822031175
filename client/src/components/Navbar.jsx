import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABEL, initials } from '../utils';
import Icon from './Icon';

function linksFor(role) {
  const common = [
    { to: '/', label: 'Tổng quan', icon: 'grid', end: true },
    { to: '/explore', label: 'Khám phá', icon: 'compass' },
  ];
  if (role === 'teacher') return [...common, { to: '/my-courses', label: 'Lớp của tôi', icon: 'book' }];
  if (role === 'student') {
    return [
      ...common,
      { to: '/my-courses', label: 'Lớp đã ghi danh', icon: 'book' },
      { to: '/grades', label: 'Điểm số', icon: 'award' },
    ];
  }
  if (role === 'admin') {
    return [
      ...common,
      { to: '/my-courses', label: 'Khóa học', icon: 'book' },
      { to: '/admin/users', label: 'Người dùng', icon: 'users' },
      { to: '/admin/categories', label: 'Danh mục', icon: 'tag' },
    ];
  }
  return common;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false); // menu mobile
  const [userOpen, setUserOpen] = useState(false); // dropdown người dùng
  const userRef = useRef(null);

  // Đóng menu khi chuyển trang
  useEffect(() => {
    setMenuOpen(false);
    setUserOpen(false);
  }, [pathname]);

  // Bấm ra ngoài thì đóng dropdown
  useEffect(() => {
    const onClick = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-logo"><Icon name="cap" size={20} /></span>
          Lớp học Trực tuyến
        </Link>

        {user && (
          <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {linksFor(user.role).map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end}>
                <Icon name={l.icon} size={17} /> {l.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="nav-right">
          {user ? (
            <div className="user-menu" ref={userRef}>
              <button className="user-btn" onClick={() => setUserOpen((o) => !o)} aria-haspopup="menu" aria-expanded={userOpen}>
                <span className="avatar">{initials(user.name)}</span>
                <span className="uname">{user.name}</span>
                <Icon name="chevronDown" size={16} />
              </button>
              {userOpen && (
                <div className="dropdown" role="menu">
                  <div className="dd-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                    <div style={{ marginTop: 6 }}><span className="badge">{ROLE_LABEL[user.role]}</span></div>
                  </div>
                  <Link to="/profile" role="menuitem"><Icon name="user" size={17} /> Hồ sơ cá nhân</Link>
                  <button className="danger-item" onClick={handleLogout} role="menuitem">
                    <Icon name="logout" size={17} /> Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="btn btn-outline btn-sm" to="/login">Đăng nhập</Link>
              <Link className="btn btn-sm" to="/register">Đăng ký</Link>
            </>
          )}

          {user && (
            <button className="menu-toggle" onClick={() => setMenuOpen((o) => !o)} aria-label="Mở menu">
              <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
