import { useEffect, useState, type ReactNode } from "react";
import cloudaLogo from "@/assets/images/CloudaLogo2.svg";
import SearchInput from "@/components/ui/SearchInput";

export interface NavItem {
  key: string;
  label: string;
  icon: string;
  href: string;
}

export interface CategoryNavItem {
  key: string;
  label: string;
  icon: string;
}

interface AppShellProps {
  children: ReactNode;
  activeSidebarKey: string;
  navItems: NavItem[];
  categoryItems: CategoryNavItem[];
  cartCount: number;
  courseCount: number;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onCategorySelect: (key: string) => void;
  onNavItemClick: (key: string) => void;
}

export default function AppShell({
  children,
  activeSidebarKey,
  navItems,
  categoryItems,
  cartCount,
  courseCount,
  searchValue,
  onSearchChange,
  onCategorySelect,
  onNavItemClick,
}: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 960px)");

    const updateViewport = (event?: MediaQueryListEvent) => {
      const matches = event?.matches ?? mediaQuery.matches;
      if (matches) {
        setIsSidebarOpen(false);
      }
    };

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);

    return () => {
      mediaQuery.removeEventListener("change", updateViewport);
    };
  }, []);

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`app-sidebar-overlay ${isSidebarOpen ? "is-open" : ""}`}
        onClick={closeSidebar}
      />

      <aside className={`app-sidebar ${isSidebarOpen ? "is-open" : ""}`}>
        <a className="app-brand-link" href="#home" aria-label="Przejdź do strony głównej">
          <div className="app-brand">
            <img className="app-brand-mark" src={cloudaLogo} alt="CloudA" />
            <div className="app-brand-separator" aria-hidden="true" />
            <div className="app-brand-meta">
              <span className="app-brand-subtitle-line">Kursy</span>
              <span className="app-brand-subtitle-line">Otwarte</span>
            </div>
          </div>
        </a>

        <nav className="app-nav" aria-label="Główna nawigacja">
          <div className="app-nav-section-label">Menu</div>
          {navItems.map((item) => (
            <a
              key={item.key}
              className={`app-nav-link ${activeSidebarKey === item.key ? "is-active" : ""}`}
              href={item.href}
              onClick={() => {
                onNavItemClick(item.key);
                closeSidebar();
              }}
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              {item.label}
            </a>
          ))}

          <div className="app-nav-divider" />

          <div className="app-nav-section-label">Popularne kategorie</div>
          {categoryItems.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className={`app-nav-category-link ${activeSidebarKey === cat.key ? "is-active" : ""}`}
              onClick={() => {
                onCategorySelect(cat.key);
                closeSidebar();
              }}
            >
              <i className={`bi ${cat.icon}`} aria-hidden="true" />
              {cat.label}
            </button>
          ))}
        </nav>

        <div className="app-sidebar-footer">
          <div className="app-sidebar-counter">
            <span className="app-sidebar-counter-number">+{courseCount}</span>
            <span className="app-sidebar-counter-label">kursów w naszej bazie</span>
          </div>
        </div>
      </aside>

      <div className="app-content">
        <header className="app-topbar">
          <button
            type="button"
            className="app-sidebar-mobile-toggle"
            aria-label="Otwórz menu"
            onClick={() => setIsSidebarOpen((s) => !s)}
          >
            <i className="bi bi-list" aria-hidden="true" />
          </button>

          <div className="app-topbar-search">
            <SearchInput
              value={searchValue}
              onChange={onSearchChange}
              placeholder="Znajdź swój kurs..."
            />
          </div>

          <div className="app-topbar-actions">
            <a className="btn-cart" href="#cart" aria-label={`Mój koszyk, ${cartCount} pozycji`}>
              <i className="bi bi-cart3" aria-hidden="true" />
              Mój koszyk
              <span className="btn-cart-badge">{cartCount}</span>
            </a>

            <div className="topbar-divider" aria-hidden="true" />

            <a
              className="topbar-icon-btn"
              href="#login"
              aria-label="Moje konto"
              title="Moje konto"
            >
              <i className="bi bi-person-circle" aria-hidden="true" />
            </a>
          </div>
        </header>

        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}
