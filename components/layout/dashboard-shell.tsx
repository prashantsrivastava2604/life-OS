import type { ReactNode } from "react";
import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";

const navItems = [ ["◫", "Overview"], ["◎", "My growth"], ["◇", "Goals"], ["≡", "Activity"] ];

export function DashboardShell({ children, userEmail, dataMode }: { children: ReactNode; userEmail: string | null; dataMode: "demo" | "connected" | "schema-needed" }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="LifeOS home"><span className="brand-mark">L</span><span>life<span className="brand-accent">os</span></span></a>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation" className="main-nav">
          {navItems.map(([icon, label], index) => <a href="#overview" className={`nav-link ${index === 0 ? "active" : ""}`} key={label}><span className="nav-icon">{icon}</span>{label}{index === 0 && <span className="nav-dot" />}</a>)}
        </nav>
        <div className="sidebar-bottom"><div className="upgrade-card"><span className="upgrade-spark">✳</span><strong>Your next chapter</strong><p>Small steps. Meaningful change.</p><a href="#goals">Explore your goals <span>↗</span></a></div><div className="profile"><div className="avatar">{userEmail?.slice(0, 2).toUpperCase() ?? "ME"}</div><div><strong>{userEmail ?? "My LifeOS"}</strong><span>{userEmail ? "Personal workspace" : "Demo workspace"}</span></div><span className="profile-menu">···</span></div></div>
      </aside>
      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-actions"><span className="today-pill"><span /> {dataMode === "connected" ? "Connected" : dataMode === "schema-needed" ? "Schema setup needed" : "Preview mode"}</span>{userEmail ? <SignOutButton /> : <Link className="sign-out-button" href="/login">Sign in</Link>}<button aria-label="Notifications" className="icon-button" type="button">♧<i /></button></div></header>
        <div className="content-wrap">{children}<footer className="footer"><span>© 2026 LifeOS</span><span>Built for the person you’re becoming <b>✳</b></span></footer></div>
      </main>
    </div>
  );
}
