import type { NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";
import PortalLayoutShell from "@/layouts/PortalLayoutShell";

const PUBLIC_NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Strona główna", icon: "bi-house-door", href: "#home" },
  { key: "shop", label: "Sklep", icon: "bi-bag", href: "#shop" },
  { key: "cart", label: "Mój koszyk", icon: "bi-cart3", href: "#cart" },
];

export default function PublicLayout(props: PortalLayoutProps) {
  return <PortalLayoutShell {...props} navItems={PUBLIC_NAV_ITEMS} />;
}
