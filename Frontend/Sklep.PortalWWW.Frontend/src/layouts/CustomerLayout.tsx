import type { NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";
import PortalLayoutShell from "@/layouts/PortalLayoutShell";

const CUSTOMER_NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Strefa Klienta", icon: "bi-house-door", href: "#home" },
  { key: "announcements", label: "Komunikaty", icon: "bi-megaphone", href: "#announcements" },
  { key: "shop", label: "Sklep", icon: "bi-bag", href: "#shop" },
  { key: "cart", label: "Mój koszyk", icon: "bi-cart3", href: "#cart" },
  { key: "myProfile", label: "Mój profil", icon: "bi-person", href: "#my-profile" },
  {
    key: "buyerProfile",
    label: "Profil kupującego",
    icon: "bi-person-lines-fill",
    href: "#buyer-profile",
  },
];

export default function CustomerLayout(props: PortalLayoutProps) {
  return <PortalLayoutShell {...props} navItems={CUSTOMER_NAV_ITEMS} />;
}
