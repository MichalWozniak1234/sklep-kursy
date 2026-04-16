import { useEffect, useMemo, useState, type ReactNode } from "react";
import cloudaLogo from "@/assets/images/CloudaLogo2.svg";

export interface NavigationItem {
  key: string;
  label: string;
  href: string;
}

export interface NavigationGroup {
  key: string;
  label: string;
  items: NavigationItem[];
}

interface AppShellProps {
  children: ReactNode;
  navigationGroups: NavigationGroup[];
  activeKey: string;
  breadcrumbs?: ReactNode;
}

export default function AppShell({
  children,
  navigationGroups,
  activeKey,
  breadcrumbs,
}: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(navigationGroups.map((group) => [group.key, true]))
  );

  const activeGroupKey = useMemo(
    () =>
      navigationGroups.find((group) =>
        group.items.some((item) => item.key === activeKey)
      )?.key ?? null,
    [activeKey, navigationGroups]
  );

  useEffect(() => {
    setExpandedGroups((currentState) => {
      const nextState = { ...currentState };

      navigationGroups.forEach((group) => {
        if (!(group.key in nextState)) {
          nextState[group.key] = true;
        }
      });

      return nextState;
    });
  }, [navigationGroups]);

  useEffect(() => {
    if (!activeGroupKey) {
      return;
    }

    setExpandedGroups((currentState) => ({
      ...currentState,
      [activeGroupKey]: true,
    }));
    setIsSidebarOpen(false);
  }, [activeGroupKey]);

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups((currentState) => ({
      ...currentState,
      [groupKey]: !currentState[groupKey],
    }));
  };

  return (
    <div className="app-shell">
      <button
        className="app-sidebar-toggle"
        type="button"
        onClick={() => setIsSidebarOpen((currentState) => !currentState)}
      >
        Menu
      </button>

      <div
        className={`app-sidebar-overlay ${isSidebarOpen ? "is-open" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside className={`app-sidebar ${isSidebarOpen ? "is-open" : ""}`}>
        <a className="app-brand-link" href="#home" aria-label="Przejdź do strony głównej">
          <div className="app-brand">
            <img className="app-brand-mark" src={cloudaLogo} alt="CloudA" />
            <div className="app-brand-meta">
              <strong className="app-brand-title">SklepKursy</strong>
              <span className="app-brand-copy">Panel administratora</span>
            </div>
          </div>
        </a>

        <nav className="app-nav" aria-label="Nawigacja panelu">
          {navigationGroups.map((group) => {
            const isExpanded = expandedGroups[group.key] ?? true;
            const isGroupActive = group.items.some((item) => item.key === activeKey);

            return (
              <section
                key={group.key}
                className={`app-nav-group ${isGroupActive ? "is-active" : ""}`}
              >
                <button
                  className={`app-nav-group-trigger ${isExpanded ? "is-expanded" : ""}`}
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                >
                  <span>{group.label}</span>
                  <span className="app-nav-group-icon" aria-hidden="true">
                    v
                  </span>
                </button>

                <div className={`app-nav-group-body ${isExpanded ? "is-expanded" : ""}`}>
                  <div className="app-nav-group-inner">
                    {group.items.map((item) => (
                      <a
                        key={item.key}
                        className={`app-nav-link ${activeKey === item.key ? "is-active" : ""}`}
                        href={item.href}
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </nav>
      </aside>

      <div className="app-content">
        <div className="app-toolbar">
          <div className="app-breadcrumbs">
            {breadcrumbs ?? "Strona główna / Zarządzanie / Moduły"}
          </div>
        </div>

        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}
