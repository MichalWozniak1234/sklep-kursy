import { useEffect, useRef, useState, type ReactNode } from "react";
import cloudaLogo from "@/assets/images/CloudaLogo2.svg";
import SearchInput from "@/components/ui/SearchInput";
import { getPortalZoneBrand } from "@/features/auth/utils/portalZone";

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

interface AccountInfo {
  displayName: string;
  email: string;
  portalZone?: string;
  roles: string[];
  hasBuyerProfile?: boolean;
  hasStudentProfile?: boolean;
}

interface AppShellProps {
  children: ReactNode;
  account?: AccountInfo | null;
  activeSidebarKey: string;
  navItems: NavItem[];
  categoryItems: CategoryNavItem[];
  cartCount: number;
  courseCount: number;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onCategorySelect: (key: string) => void;
  onNavItemClick: (key: string) => void;
  onLogout?: () => void;
  showCategoryFilters?: boolean;
  showShopTopbar?: boolean;
}

export default function AppShell({
  children,
  account = null,
  activeSidebarKey,
  navItems,
  categoryItems,
  cartCount,
  courseCount,
  searchValue,
  onSearchChange,
  onCategorySelect,
  onNavItemClick,
  onLogout,
  showCategoryFilters = true,
  showShopTopbar = false,
}: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (!isAccountMenuOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isAccountMenuOpen]);

  const closeSidebar = () => setIsSidebarOpen(false);
  const roleLabel = account?.roles.length ? account.roles.join(", ") : "Konto użytkownika";
  const zoneBrand = getPortalZoneBrand(account?.roles, account?.portalZone);
  const showBuyerProfileLink = Boolean(account?.roles.includes("Customer"));
  const showStudentProfileLink = Boolean(account?.hasStudentProfile);

  return (
    <div className="app-shell">
      <div
        className={`app-sidebar-overlay ${isSidebarOpen ? "is-open" : ""}`}
        onClick={closeSidebar}
      />

      <aside className={`app-sidebar ${isSidebarOpen ? "is-open" : ""}`}>
        <a
          className="app-brand-link"
          href="#home"
          aria-label={`Przejdź do strony głównej — ${zoneBrand.line1} ${zoneBrand.line2}`}
        >
          <div className="app-brand">
            <img className="app-brand-mark" src={cloudaLogo} alt="CloudA" />
            <div className="app-brand-separator" aria-hidden="true" />
            <div className="app-brand-meta">
              <span className="app-brand-subtitle-line">{zoneBrand.line1}</span>
              <span className="app-brand-subtitle-line">{zoneBrand.line2}</span>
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

          {showCategoryFilters ? (
            <>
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
            </>
          ) : null}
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

          {showShopTopbar ? (
            <div className="app-topbar-search">
              <SearchInput
                value={searchValue}
                onChange={onSearchChange}
                placeholder="Znajdź swój kurs..."
              />
            </div>
          ) : (
            <div aria-hidden="true" className="app-topbar-spacer" />
          )}

          <div className="app-topbar-actions">
            {showShopTopbar ? (
              <>
                <a className="btn-cart" href="#cart" aria-label={`Mój koszyk, ${cartCount} pozycji`}>
                  <i className="bi bi-cart3" aria-hidden="true" />
                  Mój koszyk
                  <span className="btn-cart-badge">{cartCount}</span>
                </a>

                <div className="topbar-divider" aria-hidden="true" />
              </>
            ) : account ? (
              <div className="app-topbar-workplace" aria-label="Narzędzia strefy">
                <button
                  className="topbar-icon-btn"
                  onClick={() => onLogout?.()}
                  title="Wyloguj się"
                  type="button"
                  aria-label="Wyloguj się"
                >
                  <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
                </button>
                <button
                  className="topbar-icon-btn topbar-icon-btn-soon"
                  disabled
                  title="Poczta (wkrótce)"
                  type="button"
                  aria-label="Poczta (wkrótce)"
                >
                  <i className="bi bi-envelope" aria-hidden="true" />
                </button>
                <button
                  className="topbar-icon-btn topbar-icon-btn-soon"
                  disabled
                  title="CloudA Office (wkrótce)"
                  type="button"
                  aria-label="CloudA Office (wkrótce)"
                >
                  <i className="bi bi-building" aria-hidden="true" />
                </button>
                <button
                  className="topbar-icon-btn topbar-icon-btn-soon"
                  disabled
                  title="Aplikacja mobilna (wkrótce)"
                  type="button"
                  aria-label="Aplikacja mobilna (wkrótce)"
                >
                  <i className="bi bi-phone" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            <div className="account-menu-wrapper" ref={accountMenuRef}>
              <button
                type="button"
                className="topbar-icon-btn"
                aria-expanded={isAccountMenuOpen}
                aria-haspopup="menu"
                aria-label="Moje konto"
                title="Moje konto"
                onClick={() => setIsAccountMenuOpen((isOpen) => !isOpen)}
              >
                <i className="bi bi-person-circle" aria-hidden="true" />
              </button>

              {isAccountMenuOpen && (
                <div className="account-menu" role="menu">
                  {account ? (
                    <>
                      <div className="account-menu-header">
                        <strong>{account.displayName || account.email}</strong>
                        <span>{roleLabel}</span>
                        <small>{account.email}</small>
                      </div>
                      <a
                        className="account-menu-item"
                        href="#my-profile"
                        role="menuitem"
                        onClick={() => setIsAccountMenuOpen(false)}
                      >
                        <i className="bi bi-person" aria-hidden="true" />
                        Mój profil
                      </a>
                      {showBuyerProfileLink ? (
                        <a
                          className="account-menu-item"
                          href="#buyer-profile"
                          role="menuitem"
                          onClick={() => setIsAccountMenuOpen(false)}
                        >
                          <i className="bi bi-person-lines-fill" aria-hidden="true" />
                          Mój profil kupującego
                        </a>
                      ) : null}
                      {showStudentProfileLink ? (
                        <a
                          className="account-menu-item"
                          href="#student-profile"
                          role="menuitem"
                          onClick={() => setIsAccountMenuOpen(false)}
                        >
                          <i className="bi bi-mortarboard" aria-hidden="true" />
                          Mój profil studencki
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className="account-menu-item"
                        role="menuitem"
                        onClick={() => {
                          setIsAccountMenuOpen(false);
                          onLogout?.();
                        }}
                      >
                        <i className="bi bi-box-arrow-right" aria-hidden="true" />
                        Wyloguj się
                      </button>
                    </>
                  ) : (
                    <>
                      <a
                        className="account-menu-item"
                        href="#login"
                        role="menuitem"
                        onClick={() => setIsAccountMenuOpen(false)}
                      >
                        <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
                        Zaloguj się
                      </a>
                      <a
                        className="account-menu-item"
                        href="#register"
                        role="menuitem"
                        onClick={() => setIsAccountMenuOpen(false)}
                      >
                        <i className="bi bi-person-plus" aria-hidden="true" />
                        Rejestracja
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}
