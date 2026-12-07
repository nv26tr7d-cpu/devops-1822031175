import Icon from './Icon';

// Trạng thái rỗng: icon + tiêu đề + mô tả + (tùy chọn) nút hành động
export default function EmptyState({ icon = 'inbox', title, children, action }) {
  return (
    <div className="card empty">
      <div className="empty-ico"><Icon name={icon} size={30} /></div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

// Khung chờ khi đang tải danh sách thẻ
export function CardSkeletons({ count = 3 }) {
  return (
    <div className="grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton skeleton-card" />
      ))}
    </div>
  );
}
