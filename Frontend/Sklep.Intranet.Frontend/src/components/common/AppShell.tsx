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
  const [isMobileViewport, setIsMobileViewport] = useState(false);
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
    const mediaQuery = window.matchMedia("(max-width: 1100px)");

    const updateViewport = (event?: MediaQueryListEvent) => {
      const matches = event?.matches ?? mediaQuery.matches;
      setIsMobileViewport(matches);
      setIsSidebarOpen(false);
    };

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);

    return () => {
      mediaQuery.removeEventListener("change", updateViewport);
    };
  }, []);

  useEffect(() => {
    if (!activeGroupKey) {
      return;
    }

    setExpandedGroups((currentState) => ({
      ...currentState,
      [activeGroupKey]: true,
    }));

    if (isMobileViewport) {
      setIsSidebarOpen(false);
    }
  }, [activeGroupKey, isMobileViewport]);

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups((currentState) => ({
      ...currentState,
      [groupKey]: !currentState[groupKey],
    }));
  };

  return (
    <div className="app-shell">
      <div
        className={`app-sidebar-overlay ${isSidebarOpen ? "is-open" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside
        id="app-sidebar"
        className={`app-sidebar ${isSidebarOpen ? "is-open" : ""}`}
      >
        <a className="app-brand-link" href="#home" aria-label="Przejdz do strony glownej">
          <div className="app-brand">
            <img className="app-brand-mark" src={cloudaLogo} alt="CloudA" />
            <div className="app-brand-meta">
              <strong className="app-brand-title">SklepKursy</strong>
              <span className="app-brand-copy">Panel administratora</span>
            </div>
          </div>
        </a>

        <button
          className="app-sidebar-toggle"
          type="button"
          onClick={() => setIsSidebarOpen((currentState) => !currentState)}
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          aria-label={isSidebarOpen ? "Zwin nawigacje boczna" : "Rozwin nawigacje boczna"}
        >
          <span className="app-sidebar-toggle-icon" aria-hidden="true">
            {isSidebarOpen ? "\u2039" : "\u203A"}
          </span>
        </button>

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
            {breadcrumbs ?? "Strona glowna / Zarzadzanie / Moduly"}
          </div>
        </div>

        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}
