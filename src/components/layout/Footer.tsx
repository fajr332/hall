import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-shell">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link href="/" className="logo" aria-label="حلّ، الرئيسية">حــــــلّ</Link>
            <span className="footer-note">من مشكلة… لفكرة… لحلّ</span>
          </div>
          <nav className="footer-links" aria-label="روابط التذييل">
            <Link className="nav-link" href="/problems">استكشف المشاكل</Link>
            <Link className="nav-link" href="/about">عن حلّ</Link>
            <Link className="nav-link" href="/suggestions">اقتراحاتكم</Link>
            <Link className="nav-link" href="/privacy">الخصوصية</Link>
          </nav>
        </div>
        <p className="footer-bottom">صُنعت بمحبة، لكل عقل مبدع 🤍</p>
      </div>
    </footer>
  );
}