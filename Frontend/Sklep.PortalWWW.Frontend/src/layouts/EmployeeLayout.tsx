import type { NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";
import PortalLayoutShell from "@/layouts/PortalLayoutShell";

const EMPLOYEE_NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Strefa Pracownika", icon: "bi-house-door", href: "#home" },
  { key: "shop", label: "Sklep", icon: "bi-bag", href: "#shop" },
];

export default function EmployeeLayout(props: PortalLayoutProps) {
  return <PortalLayoutShell {...props} navItems={EMPLOYEE_NAV_ITEMS} />;
}
