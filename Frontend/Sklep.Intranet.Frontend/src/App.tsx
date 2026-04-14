import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import AppShell from "./components/layout/AppShell";
import BuyersPage from "./pages/BuyersPage";
import CategoriesPage from "./pages/CategoriesPage";
import CoursesPage from "./pages/CoursesPage";
import EnrollmentsPage from "./pages/EnrollmentsPage";
import LecturersPage from "./pages/LecturersPage";
import OrderItemsPage from "./pages/OrderItemsPage";
import OrdersPage from "./pages/OrdersPage";
import PaymentsPage from "./pages/PaymentsPage";
import UsersPage from "./pages/UsersPage";
import "./styles/admin-theme.css";

type PageKey = "courses" | "categories" | "lecturers" | "buyers" | "users" | "orders" | "order-items" | "payments" | "enrollments";

const pages: Record<PageKey, { label: string; render: () => ReactElement }> = {
  courses: {
    label: "Kursy",
    render: () => <CoursesPage />,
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
};

function getPageFromHash(): PageKey {
  const hash = window.location.hash.replace("#", "");

  if (
    hash === "categories" ||
    hash === "lecturers" ||
    hash === "courses" ||
    hash === "buyers" ||
    hash === "users" ||
    hash === "orders" ||
    hash === "order-items" ||
    hash === "payments" ||
    hash === "enrollments"
  ) {
    return hash;
  }

  return "courses";
}

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>(getPageFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  const activeView = pages[activePage].render();

  return (
    <AppShell
      activeKey={activePage}
      navigationItems={(Object.entries(pages) as [PageKey, (typeof pages)[PageKey]][]).map(
        ([key, page]) => ({
          key,
          label: page.label,
          href: `#${key}`,
        })
      )}
    >
      {activeView}
    </AppShell>
  );
}
