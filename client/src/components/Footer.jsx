export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span>© {new Date().getFullYear()} Lớp học Trực tuyến · Bài tiểu luận môn Lập trình Web (MERN Stack)</span>
        <span>MongoDB · Express · React · Node.js</span>
      </div>
    </footer>
  );
}
