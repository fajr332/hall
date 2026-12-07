"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/layout/Icon";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setMenuOpen(false);
  const onProblems = pathname.startsWith("/problems");

  return (
    <header className="site-header">
      <div className="page-shell header-inner">
        <Link className="logo" href="/" aria-label="حلّ، الرئيسية">حــــــلّ</Link>

        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="التنقل الرئيسي">
          <Link className={`nav-link${pathname === "/" ? " active" : ""}`} href="/" onClick={close} aria-current={pathname === "/" ? "page" : undefined}>الرئيسية</Link>
          <Link className={`nav-link${onProblems ? " active" : ""}`} href="/problems" onClick={close} aria-current={onProblems ? "page" : undefined}>استكشف المشاكل</Link>
          <Link className={`nav-link${pathname === "/about" ? " active" : ""}`} href="/about" onClick={close} aria-current={pathname === "/about" ? "page" : undefined}>عن حلّ</Link>
        </nav>

        <Link className="retro-button retro-sun header-share" href="/submit">
          <Icon name="plus" />شارك مشكلتك
        </Link>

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