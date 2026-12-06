"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/layout/Icon";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="page-shell header-inner">
        <Link className="logo" href="/" aria-label="حلّ، الرئيسية">حــــــلّ</Link>

        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="التنقل الرئيسي">
          <Link className="nav-link active" href="/" onClick={() => setMenuOpen(false)} aria-current="page">الرئيسية</Link>
          <a className="nav-link" href="#latest" onClick={() => setMenuOpen(false)}>استكشف المشاكل</a>
          <button type="button" className="retro-nav nav-link deferred" disabled title="قريبًا">عن حلّ</button>
        </nav>

        <button type="button" className="retro-button retro-sun header-share deferred" disabled title="قريبًا">
          <Icon name="plus" />شارك مشكلتك
        </button>

        <button
          type="button"
          className="retro-nav mobile-menu"
          aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name="menu" />
        </button>
      </div>
    </header>
  );
}