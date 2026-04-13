import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import CategoriesPage from "./pages/CategoriesPage";
import CoursesPage from "./pages/CoursesPage";
import LecturersPage from "./pages/LecturersPage";
import "./styles/admin-theme.css";

type PageKey = "courses" | "categories" | "lecturers";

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
};

function getPageFromHash(): PageKey {
  const hash = window.location.hash.replace("#", "");

  if (hash === "categories" || hash === "lecturers" || hash === "courses") {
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
    <div>
      <nav className="admin-nav">
        {(Object.entries(pages) as [PageKey, (typeof pages)[PageKey]][]).map(([key, page]) => (
          <a
            key={key}
            className={`admin-nav-link ${activePage === key ? "is-active" : ""}`}
            href={`#${key}`}
          >
            {page.label}
          </a>
        ))}
      </nav>

      {activeView}
    </div>
  );
}
