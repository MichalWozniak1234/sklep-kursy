import type { ReactNode } from "react";
import cloudaLogo from "@/assets/images/CloudaLogo2.svg";

interface NavigationItem {
  key: string;
  label: string;
  href: string;
}

interface AppShellProps {
  children: ReactNode;
  navigationItems: NavigationItem[];
  activeKey: string;
  breadcrumbs?: ReactNode;
}

export default function AppShell({
  children,
  navigationItems,
  activeKey,
  breadcrumbs,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="app-brand-link" href="#home" aria-label="Przejdz do strony glownej">
          <div className="app-brand">
            <img className="app-brand-mark" src={cloudaLogo} alt="CloudA" />
            <div className="app-brand-meta">
              <strong className="app-brand-title">SklepKursy</strong>
              <span className="app-brand-copy">Zarzadzaj studiami, kursami i prowadzacymi</span>
            </div>
          </div>
        </a>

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

        <div className="app-breadcrumbs">{breadcrumbs ?? "Strona glowna / Zarzadzanie / Moduly"}</div>
      </div>

      <main className="app-main">{children}</main>
    </div>
  );
}
