import type { NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";
import PortalLayoutShell from "@/layouts/PortalLayoutShell";
import { hasIntranetAccess } from "@/features/auth/utils/backofficeAccess";

const INTRANET_URL = import.meta.env.VITE_INTRANET_URL ?? "http://localhost:8081";

function buildEmployeeNavItems(user: PortalLayoutProps["account"]): NavItem[] {
  const items: NavItem[] = [
    { key: "home", label: "Strefa Pracownika", icon: "bi-house-door", href: "#home" },
    { key: "myCourses", label: "Moje kursy", icon: "bi-collection-play", href: "#my-courses" },
    { key: "lecturerTests", label: "Testy", icon: "bi-journal-check", href: "#tests" },
    { key: "shop", label: "Sklep", icon: "bi-bag", href: "#shop" },
    { key: "myProfile", label: "Mój profil", icon: "bi-person", href: "#my-profile" },
  ];

  if (hasIntranetAccess(user)) {
    items.push({
      key: "administration",
      label: "Administracja",
      icon: "bi-window-sidebar",
      href: INTRANET_URL,
    });
  }

  return items;
}

export default function EmployeeLayout(props: PortalLayoutProps) {
  return <PortalLayoutShell {...props} navItems={buildEmployeeNavItems(props.account)} />;
}
