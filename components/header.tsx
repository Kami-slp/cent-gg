"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, Sun, Moon, LayoutDashboard } from "lucide-react";
import { Brand } from "./brand";
import { Button } from "./ui/button";
export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    setLight(document.documentElement.dataset.theme === "light");
  }, []);
  function toggle() {
    const theme =
      document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("cent-theme", theme);
    } catch {}
    setLight(theme === "light");
  }
  return (
    <button
      className="icon-btn theme-btn"
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      onClick={toggle}
    >
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  const nav = [
    ["Platform", "/#platform"],
    ["Exam sections", "/#subjects"],
    ["Pricing", "/#pricing"],
    ["FAQ", "/#faq"],
  ];
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([n, url]) => (
            <Link key={n} href={url}>
              {n}
            </Link>
          ))}
        </nav>
        <div className="header-end">
          <ThemeToggle />
          <span className="header-divider" />
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard" aria-label="Dashboard">
              <LayoutDashboard size={15} />
              <span className="dashboard-label">Dashboard</span>
            </Link>
          </Button>
          <button
            className="icon-btn mobile-toggle"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav">
          {nav.map(([n, url]) => (
            <Link key={n} href={url} onClick={() => setOpen(false)}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
