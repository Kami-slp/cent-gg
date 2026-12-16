import Link from "next/link";
import {
  LayoutDashboard,
  LibraryBig,
  History,
  ChartNoAxesColumnIncreasing,
  Globe,
  PanelLeft,
  UserRound,
} from "lucide-react";
import { Brand } from "./brand";
import { ThemeToggle } from "./header";
export function WorkspaceShell({
  page,
  children,
}: {
  page: string;
  children: React.ReactNode;
}) {
  const nav = [
    { href: "/dashboard", name: "Overview", icon: LayoutDashboard },
    { href: "/mock-exams", name: "Mock exams", icon: LibraryBig },
    { href: "/dashboard#history", name: "Exam history", icon: History },
    {
      href: "/dashboard#performance",
      name: "Performance",
      icon: ChartNoAxesColumnIncreasing,
    },
  ];
  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar">
        <Brand />
        <p className="overline">WORKSPACE</p>
        <nav className="workspace-nav" aria-label="Workspace navigation">
          {nav.map(({ href, name, icon: Icon }) => (
            <Link
              key={name}
              href={href}
              className={page === name ? "active" : ""}
              aria-current={page === name ? "page" : undefined}
            >
              <Icon size={18} />
              {name}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <Link href="/">
            <Globe size={16} /> Platform home
          </Link>
          <span>
            <UserRound size={17} /> Local workspace
          </span>
        </div>
      </aside>
      <div className="workspace-content">
        <div className="workspace-top">
          <div className="breadcrumb">
            <PanelLeft size={17} />
            <Link href="/dashboard">Workspace</Link>
            <span>/</span>
            <b>{page}</b>
          </div>
          <ThemeToggle />
        </div>
        <main id="main" className="workspace-main">
          {children}
        </main>
      </div>
    </div>
  );
}
