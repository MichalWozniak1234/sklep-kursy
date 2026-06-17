import type { ReactNode } from "react";
import type { CategoryNavItem } from "@/components/common/AppShell";
import type { CurrentUser } from "@/features/auth/types/auth";

export interface PortalLayoutProps {
  children: ReactNode;
  account: CurrentUser | null;
  activeSidebarKey: string;
  cartCount: number;
  categoryItems: CategoryNavItem[];
  courseCount: number;
  searchValue: string;
  showCategoryFilters: boolean;
  showShopTopbar: boolean;
  onCategorySelect: (key: string) => void;
  onLogout: () => void;
  onNavItemClick: (key: string) => void;
  onSearchChange: (value: string) => void;
}
