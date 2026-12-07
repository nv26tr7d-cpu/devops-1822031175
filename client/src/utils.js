export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Có lỗi xảy ra';

export const fileUrl = (p) => (p ? `${import.meta.env.VITE_FILE_BASE || ''}${p}` : '#');

export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
    : '—';

// Giá trị cho <input type="datetime-local">
export const toInputDateTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const off = date.getTimezoneOffset() * 60000;
  return new Date(date - off).toISOString().slice(0, 16);
};

export const ROLE_LABEL = { admin: 'Quản trị viên', teacher: 'Giảng viên', student: 'Sinh viên' };

// Chữ cái đầu của tên (cho avatar)
export const initials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts.length === 1 ? parts[0][0] : parts[parts.length - 1][0]).toUpperCase();
};

// Màu nền cố định theo tên khóa học (mỗi khóa một gradient riêng)
const GRADIENTS = [
  ['#4f46e5', '#7c3aed'],
  ['#0ea5e9', '#6366f1'],
  ['#10b981', '#0ea5e9'],
  ['#f59e0b', '#ef4444'],
  ['#ec4899', '#8b5cf6'],
  ['#14b8a6', '#22c55e'],
  ['#f97316', '#e11d48'],
  ['#3b82f6', '#06b6d4'],
];

export const coverStyle = (title = '') => {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) >>> 0;
  const [a, b] = GRADIENTS[h % GRADIENTS.length];
  return { background: `linear-gradient(135deg, ${a}, ${b})` };
};

export const coverLetter = (title = '') => (title.trim()[0] || '?').toUpperCase();

// Còn bao lâu đến hạn nộp (trả về chuỗi + trạng thái)
export const dueInfo = (dueDate) => {
  if (!dueDate) return { text: 'Không có hạn nộp', state: 'none' };
  const diff = new Date(dueDate) - new Date();
  if (diff < 0) return { text: 'Đã quá hạn', state: 'late' };
  const days = Math.floor(diff / 86400000);
  if (days >= 1) return { text: `Còn ${days} ngày`, state: days <= 2 ? 'soon' : 'ok' };
  const hours = Math.max(1, Math.floor(diff / 3600000));
  return { text: `Còn ${hours} giờ`, state: 'soon' };
};
