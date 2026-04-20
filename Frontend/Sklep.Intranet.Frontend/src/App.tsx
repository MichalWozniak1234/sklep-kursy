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
    label: "Prowadzący",
    render: () => <LecturersPage />,
  },
  buyers: {
    label: "Kupujący",
    render: () => <BuyersPage />,
  },
  users: {
    label: "Użytkownicy",
    render: () => <UsersPage />,
  },
  orders: {
    label: "Zamówienia",
    render: () => <OrdersPage />,
  },
  "order-items": {
    label: "Pozycje zamówień",
    render: () => <OrderItemsPage />,
  },
  payments: {
    label: "Płatności",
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

/** Kolejność modułów na stronie głównej i spójna z priorytetem w sidebarze. */
const modulePageKeysInNavOrder: ModulePageKey[] = [
  "subjects",
  "courses",
  "lecturers",
  "enrollments",
  "buyers",
  "orders",
  "order-items",
  "payments",
  "users",
  "categories",
  "course-delivery-forms",
  "semesters",
];

function navigationItemFor(key: ModulePageKey): NavigationItem {
  const page = modulePages[key];
  return { key, label: page.label, href: `#${key}` };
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

  const navigationItems: NavigationItem[] = modulePageKeysInNavOrder.map(navigationItemFor);

  const navigationGroups: NavigationGroup[] = [
    {
      key: "program",
      label: "Program",
      items: [
        navigationItemFor("subjects"),
        navigationItemFor("courses"),
        navigationItemFor("lecturers"),
        navigationItemFor("enrollments"),
      ],
    },
    {
      key: "sales",
      label: "Sprzedaż",
      items: [
        navigationItemFor("buyers"),
        navigationItemFor("orders"),
        navigationItemFor("order-items"),
        navigationItemFor("payments"),
      ],
    },
    {
      key: "admin",
      label: "Administracja",
      items: [navigationItemFor("users")],
    },
    {
      key: "dictionaries",
      label: "Słowniki",
      items: [
        navigationItemFor("categories"),
        navigationItemFor("course-delivery-forms"),
        navigationItemFor("semesters"),
      ],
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
