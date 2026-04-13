import type { ReactNode } from "react";

interface NavigationItem {
  key: string;
  label: string;
  href: string;
}

interface AppShellProps {
  children: ReactNode;
  navigationItems: NavigationItem[];
  activeKey: string;
}

export default function AppShell({
  children,
  navigationItems,
  activeKey,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <span className="app-brand-mark">CloudA</span>
          <div className="app-brand-meta">
            <strong className="app-brand-title">Sklep.Intranet</strong>
            <span className="app-brand-copy">Zarzadzaj studiami, kursami i prowadzacymi</span>
          </div>
        </div>

        <div className="app-user-pill">Panel administratora</div>
      </header>

      <div className="app-toolbar">
        <nav className="app-nav" aria-label="Nawigacja panelu">
          {navigationItems.map((item) => (
            <a
              key={item.key}
              className={`app-nav-link ${activeKey === item.key ? "is-active" : ""}`}
              href={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="app-breadcrumbs">Strona glowna / Zarzadzanie / Moduly</div>
      </div>

      <main className="app-main">{children}</main>
    </div>
  );
}
