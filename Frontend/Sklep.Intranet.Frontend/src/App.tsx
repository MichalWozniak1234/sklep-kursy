import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import AppShell, {
  type NavigationGroup,
  type NavigationItem,
} from "@/components/common/AppShell";
import BuyersPage from "./pages/BuyersPage";
import CategoriesPage from "./pages/CategoriesPage";
import CourseDeliveryFormsPage from "./pages/CourseDeliveryFormsPage";
import CoursesPage from "./pages/CoursesPage";
import EnrollmentsPage from "./pages/EnrollmentsPage";
import HomePage from "./pages/HomePage";
import LecturersPage from "./pages/LecturersPage";
import OrderItemsPage from "./pages/OrderItemsPage";
import OrdersPage from "./pages/OrdersPage";
import PaymentsPage from "./pages/PaymentsPage";
import SemestersPage from "./pages/SemestersPage";
import SubjectsPage from "./pages/SubjectsPage";
import UsersPage from "./pages/UsersPage";

type ModulePageKey =
  | "subjects"
  | "courses"
  | "course-delivery-forms"
  | "categories"
  | "lecturers"
  | "buyers"
  | "users"
  | "orders"
  | "order-items"
  | "payments"
  | "enrollments"
  | "semesters";

type AppPageKey = "home" | ModulePageKey;

const modulePages: Record<ModulePageKey, { label: string; render: () => ReactElement }> = {
  subjects: {
    label: "Przedmioty",
    render: () => <SubjectsPage />,
  },
  courses: {
    label: "Kursy",
    render: () => <CoursesPage />,
  },
  "course-delivery-forms": {
    label: "Formy realizacji",
    render: () => <CourseDeliveryFormsPage />,
  },
  categories: {
    label: "Kategorie",
    render: () => <CategoriesPage />,
  },
  lecturers: {
    label: "Prowadzacy",
    render: () => <LecturersPage />,
  },
  buyers: {
    label: "Kupujacy",
    render: () => <BuyersPage />,
  },
  users: {
    label: "Uzytkownicy",
    render: () => <UsersPage />,
  },
  orders: {
    label: "Zamowienia",
    render: () => <OrdersPage />,
  },
  "order-items": {
    label: "Pozycje zamowien",
    render: () => <OrderItemsPage />,
  },
  payments: {
    label: "Platnosci",
    render: () => <PaymentsPage />,
  },
  enrollments: {
    label: "Zapisy",
    render: () => <EnrollmentsPage />,
  },
  semesters: {
    label: "Semestry",
    render: () => <SemestersPage />,
  },
};

function getPageFromHash(): AppPageKey {
  const hash = window.location.hash.replace("#", "");

  if (hash === "" || hash === "home") {
    return "home";
  }

  if (
    hash === "subjects" ||
    hash === "courses" ||
    hash === "course-delivery-forms" ||
    hash === "categories" ||
    hash === "lecturers" ||
    hash === "buyers" ||
    hash === "users" ||
    hash === "orders" ||
    hash === "order-items" ||
    hash === "payments" ||
    hash === "enrollments" ||
    hash === "semesters"
  ) {
    return hash;
  }

  return "home";
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPageKey>(getPageFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  const navigationItems: NavigationItem[] = (
    Object.entries(modulePages) as [ModulePageKey, (typeof modulePages)[ModulePageKey]][]
  ).map(([key, page]) => ({
    key,
    label: page.label,
    href: `#${key}`,
  }));

  const navigationGroups: NavigationGroup[] = [
    {
      key: "offer",
      label: "Oferta",
      items: navigationItems.filter((item) =>
        [
          "subjects",
          "courses",
          "course-delivery-forms",
          "categories",
          "lecturers",
          "enrollments",
          "semesters",
        ].includes(item.key)
      ),
    },
    {
      key: "sales",
      label: "Sprzedaz",
      items: navigationItems.filter((item) =>
        ["buyers", "orders", "order-items", "payments"].includes(item.key)
      ),
    },
    {
      key: "admin",
      label: "Administracja",
      items: navigationItems.filter((item) => item.key === "users"),
    },
  ];

  const activeView =
    activePage === "home"
      ? <HomePage navigationItems={navigationItems} />
      : modulePages[activePage].render();

  const breadcrumbs =
    activePage === "home" ? (
      <>
        <a className="app-breadcrumb-link" href="#home">
          Strona glowna
        </a>{" "}
        / Moduly
      </>
    ) : (
      <>
        <a className="app-breadcrumb-link" href="#home">
          Strona glowna
        </a>{" "}
        / Zarzadzanie / {modulePages[activePage].label}
      </>
    );

  return (
    <AppShell
      activeKey={activePage}
      breadcrumbs={breadcrumbs}
      navigationGroups={navigationGroups}
    >
      {activeView}
    </AppShell>
  );
}
