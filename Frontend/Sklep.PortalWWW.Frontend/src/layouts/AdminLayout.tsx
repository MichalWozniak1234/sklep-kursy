import type { NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";
import PortalLayoutShell from "@/layouts/PortalLayoutShell";

const ADMIN_NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Strefa Admina", icon: "bi-house-door", href: "#home" },
  { key: "announcements", label: "Komunikaty", icon: "bi-megaphone", href: "#announcements" },
  { key: "shop", label: "Sklep", icon: "bi-bag", href: "#shop" },
  { key: "myProfile", label: "Mój profil", icon: "bi-person", href: "#my-profile" },
];

export default function AdminLayout(props: PortalLayoutProps) {
  return <PortalLayoutShell {...props} navItems={ADMIN_NAV_ITEMS} />;
}
