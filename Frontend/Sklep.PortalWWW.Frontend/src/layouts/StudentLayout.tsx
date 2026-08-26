import type { NavItem } from "@/components/common/AppShell";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";
import PortalLayoutShell from "@/layouts/PortalLayoutShell";

const STUDENT_NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Strefa Studenta", icon: "bi-house-door", href: "#home" },
  { key: "announcements", label: "Komunikaty", icon: "bi-megaphone", href: "#announcements" },
  { key: "myCourses", label: "Moje kursy", icon: "bi-collection-play", href: "#my-courses" },
  { key: "schedule", label: "Harmonogram", icon: "bi-calendar-week", href: "#schedule" },
  { key: "studyPlans", label: "Plan studiów", icon: "bi-journal-text", href: "#study-plans" },
  { key: "studentPayments", label: "Płatności", icon: "bi-credit-card", href: "#student-payments" },
  { key: "studentTasks", label: "Zadania", icon: "bi-pencil-square", href: "#student-tasks" },
  { key: "studentGrades", label: "Oceny", icon: "bi-journal-check", href: "#student-grades" },
  { key: "myTests", label: "Testy", icon: "bi-journal-richtext", href: "#my-tests" },
  { key: "shop", label: "Sklep", icon: "bi-bag", href: "#shop" },
  { key: "cart", label: "Mój koszyk", icon: "bi-cart3", href: "#cart" },
  { key: "myProfile", label: "Mój profil", icon: "bi-person", href: "#my-profile" },
  {
    key: "studentAccount",
    label: "Profil studenta",
    icon: "bi-mortarboard",
    href: "#student-profile",
  },
];

export default function StudentLayout(props: PortalLayoutProps) {
  return <PortalLayoutShell {...props} navItems={STUDENT_NAV_ITEMS} />;
}
