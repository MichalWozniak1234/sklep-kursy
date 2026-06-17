import AppShell, { type NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";

interface PortalLayoutShellProps extends PortalLayoutProps {
  navItems: NavItem[];
}

export default function PortalLayoutShell({
  children,
  account,
  activeSidebarKey,
  cartCount,
  categoryItems,
  courseCount,
  navItems,
  searchValue,
  showCategoryFilters,
  showShopTopbar,
  onCategorySelect,
  onLogout,
  onNavItemClick,
  onSearchChange,
}: PortalLayoutShellProps) {
  return (
    <AppShell
      activeSidebarKey={activeSidebarKey}
      cartCount={cartCount}
      categoryItems={categoryItems}
      courseCount={courseCount}
      navItems={navItems}
      onCategorySelect={onCategorySelect}
      onNavItemClick={onNavItemClick}
      onSearchChange={onSearchChange}
      searchValue={searchValue}
      account={account}
      onLogout={onLogout}
      showCategoryFilters={showCategoryFilters}
      showShopTopbar={showShopTopbar}
    >
      {children}
    </AppShell>
  );
}
