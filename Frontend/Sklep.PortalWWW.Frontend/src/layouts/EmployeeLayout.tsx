import type { NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";
import PortalLayoutShell from "@/layouts/PortalLayoutShell";
import { hasIntranetAccess } from "@/features/auth/utils/backofficeAccess";
import { canManagePortalContent } from "@/features/auth/utils/portalFunctions";

const INTRANET_URL = import.meta.env.VITE_INTRANET_URL ?? "http://localhost:8081";

function buildEmployeeNavItems(user: PortalLayoutProps["account"]): NavItem[] {
  const items: NavItem[] = [
    { key: "home", label: "Strefa Pracownika", icon: "bi-house-door", href: "#home" },
    { key: "announcements", label: "Komunikaty", icon: "bi-megaphone", href: "#announcements" },
    { key: "myCourses", label: "Moje kursy", icon: "bi-collection-play", href: "#my-courses" },
    { key: "schedule", label: "Harmonogram", icon: "bi-calendar-week", href: "#schedule" },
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

  if (canManagePortalContent(user)) {
    items.push(
      {
        key: "marketingAnnouncements",
        label: "Zarządzaj komunikatami",
        icon: "bi-megaphone",
        href: "#marketing/announcements",
      },
      {
        key: "marketingNews",
        label: "Aktualnosci",
        icon: "bi-newspaper",
        href: "#marketing/news",
      }
    );
  }

  return items;
}

export default function EmployeeLayout(props: PortalLayoutProps) {
  return <PortalLayoutShell {...props} navItems={buildEmployeeNavItems(props.account)} />;
}
