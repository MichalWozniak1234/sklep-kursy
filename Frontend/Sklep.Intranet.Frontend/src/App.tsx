import type { ReactElement, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import AppShell, {
  type NavigationGroup,
  type NavigationItem,
} from "@/components/common/AppShell";
import { setAccessToken } from "@/api/axios";
import AccessDeniedPage from "@/features/auth/components/AccessDeniedPage";
import LoginPage from "@/features/auth/components/LoginPage";
import { authApi } from "@/features/auth/api/authApi";
import { AUTH_UNAUTHORIZED_EVENT, BACKOFFICE_ROLES } from "@/features/auth/constants";
import type { AuthResponse, AuthSession, CurrentUser } from "@/features/auth/types/auth";
import {
  clearAuthSession,
  loadStoredAuthSession,
  saveAuthSession,
} from "@/features/auth/utils/authStorage";
import BuyersPage from "./pages/BuyersPage";
import CategoriesPage from "./pages/CategoriesPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import CourseDeliveryFormsPage from "./pages/CourseDeliveryFormsPage";
import CourseGroupsPage from "./pages/CourseGroupsPage";
import DeliveryModesPage from "./pages/DeliveryModesPage";
import UniversitiesPage from "./pages/UniversitiesPage";
import FieldOfStudiesPage from "./pages/FieldOfStudiesPage";
import StudyLanguagesPage from "./pages/StudyLanguagesPage";
import StudyTypesPage from "./pages/StudyTypesPage";
import FacultiesPage from "./pages/FacultiesPage";
import SpecializationsPage from "./pages/SpecializationsPage";
import CoursesPage from "./pages/CoursesPage";
import EnrollmentsPage from "./pages/EnrollmentsPage";
import HomePage from "./pages/HomePage";
import JobPositionsPage from "./pages/JobPositionsPage";
import LecturersPage from "./pages/LecturersPage";
import LecturerTitlesPage from "./pages/LecturerTitlesPage";
import OrderItemsPage from "./pages/OrderItemsPage";
import OrdersPage from "./pages/OrdersPage";
import PaymentsPage from "./pages/PaymentsPage";
import RoomsPage from "./pages/RoomsPage";
import ScheduleHolidaysPage from "./pages/ScheduleHolidaysPage";
import SchedulePage from "./pages/SchedulePage";
import SemestersPage from "./pages/SemestersPage";
import StudentGroupsPage from "./pages/StudentGroupsPage";
import StudentsPage from "./pages/StudentsPage";
import SubjectsPage from "./pages/SubjectsPage";
import StudyPlansPage from "./pages/StudyPlansPage";
import SystemParametersPage from "./pages/SystemParametersPage";
import WorkersPage from "./pages/WorkersPage";
import UsersPage from "./pages/UsersPage";

type ModulePageKey =
  | "subjects"
  | "courses"
  | "students"
  | "student-groups"
  | "course-groups"
  | "course-delivery-forms"
  | "delivery-modes"
  | "universities"
  | "field-of-studies"
  | "study-languages"
  | "study-types"
  | "faculties"
  | "specializations"
  | "categories"
  | "departments"
  | "job-positions"
  | "lecturer-titles"
  | "lecturers"
  | "workers"
  | "buyers"
  | "users"
  | "orders"
  | "order-items"
  | "payments"
  | "enrollments"
  | "rooms"
  | "schedule-holidays"
  | "schedule"
  | "semesters"
  | "study-plans"
  | "system-parameters";

type AppPageKey = "home" | ModulePageKey;
type AuthStatus = "bootstrapping" | "anonymous" | "authenticated" | "forbidden";

const modulePages: Record<ModulePageKey, { label: ReactNode; render: () => ReactElement }> = {
  subjects: {
    label: "Przedmioty",
    render: () => <SubjectsPage />,
  },
  courses: {
    label: "Kursy",
    render: () => <CoursesPage />,
  },
  students: {
    label: "Studenci",
    render: () => <StudentsPage />,
  },
  "student-groups": {
    label: "Grupy studentow",
    render: () => <StudentGroupsPage />,
  },
  "course-groups": {
    label: "Grupy kursow",
    render: () => <CourseGroupsPage />,
  },
  "course-delivery-forms": {
    label: "Formy realizacji",
    render: () => <CourseDeliveryFormsPage />,
  },
  "delivery-modes": {
    label: "Tryb realizacji",
    render: () => <DeliveryModesPage />,
  },
  universities: {
    label: "Uczelnie",
    render: () => <UniversitiesPage />,
  },
  "field-of-studies": {
    label: "Kierunki",
    render: () => <FieldOfStudiesPage />,
  },
  "study-languages": {
    label: "Języki",
    render: () => <StudyLanguagesPage />,
  },
  "study-types": {
    label: "Rodzaje studiów",
    render: () => <StudyTypesPage />,
  },
  faculties: {
    label: "Wydziały",
    render: () => <FacultiesPage />,
  },
  specializations: {
    label: "Specjalności",
    render: () => <SpecializationsPage />,
  },
  categories: {
    label: "Kategorie",
    render: () => <CategoriesPage />,
  },
  departments: {
    label: "Dzialy",
    render: () => <DepartmentsPage />,
  },
  "job-positions": {
    label: "Funkcje",
    render: () => <JobPositionsPage />,
  },
  "lecturer-titles": {
    label: "Tytuly prowadzacych",
    render: () => <LecturerTitlesPage />,
  },
  lecturers: {
    label: "Prowadzacy",
    render: () => <LecturersPage />,
  },
  workers: {
    label: "Pracownicy",
    render: () => <WorkersPage />,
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
  "study-plans": {
    label: "Plany studiow",
    render: () => <StudyPlansPage />,
  },
  rooms: {
    label: "Sale",
    render: () => <RoomsPage />,
  },
  "schedule-holidays": {
    label: "Dni wolne",
    render: () => <ScheduleHolidaysPage />,
  },
  schedule: {
    label: (
      <span className="app-nav-item-label-with-icon">
        <span>Harmonogram</span>
        <i className="bi bi-calendar3 schedule-bi" aria-hidden />
      </span>
    ),
    render: () => <SchedulePage />,
  },
  "system-parameters": {
    label: "Parametry systemu",
    render: () => <SystemParametersPage />,
  },
};

const adminModulePageKeys: ModulePageKey[] = [
  "subjects",
  "courses",
  "students",
  "student-groups",
  "course-groups",
  "course-delivery-forms",
  "delivery-modes",
  "universities",
  "field-of-studies",
  "study-languages",
  "study-types",
  "faculties",
  "specializations",
  "categories",
  "departments",
  "job-positions",
  "lecturer-titles",
  "lecturers",
  "workers",
  "users",
  "rooms",
  "schedule",
  "schedule-holidays",
  "semesters",
  "study-plans",
  "system-parameters",
];

const employeeModulePageKeys: ModulePageKey[] = [
  "buyers",
  "orders",
  "order-items",
  "payments",
  "enrollments",
];

function hasRole(user: CurrentUser | null, role: string) {
  return user?.roles.includes(role) ?? false;
}

function hasBackofficeAccess(user: CurrentUser | null) {
  if (!user) {
    return false;
  }

  return BACKOFFICE_ROLES.some((role) => user.roles.includes(role));
}

function getAccessibleModuleKeys(user: CurrentUser | null): ModulePageKey[] {
  if (!user) {
    return [];
  }

  if (hasRole(user, "Admin")) {
    return [...adminModulePageKeys, ...employeeModulePageKeys];
  }

  if (hasRole(user, "BackofficeOperator")) {
    return employeeModulePageKeys;
  }

  return [];
}

function getPageFromHash(accessibleModules: Set<ModulePageKey>): AppPageKey {
  const hash = window.location.hash.replace("#", "");

  if (hash === "" || hash === "home") {
    return "home";
  }

  if (
    (hash === "subjects" ||
      hash === "courses" ||
      hash === "students" ||
      hash === "student-groups" ||
      hash === "course-groups" ||
      hash === "course-delivery-forms" ||
      hash === "delivery-modes" ||
      hash === "universities" ||
      hash === "field-of-studies" ||
      hash === "study-languages" ||
      hash === "study-types" ||
      hash === "faculties" ||
      hash === "specializations" ||
      hash === "categories" ||
      hash === "departments" ||
      hash === "job-positions" ||
      hash === "lecturer-titles" ||
      hash === "lecturers" ||
      hash === "workers" ||
      hash === "buyers" ||
      hash === "users" ||
      hash === "orders" ||
      hash === "order-items" ||
      hash === "payments" ||
      hash === "enrollments" ||
      hash === "rooms" ||
      hash === "schedule-holidays" ||
      hash === "schedule" ||
      hash === "semesters" ||
      hash === "study-plans" ||
      hash === "system-parameters") &&
    accessibleModules.has(hash)
  ) {
    return hash;
  }

  return "home";
}

function toNavigationItem(key: ModulePageKey): NavigationItem {
  const page = modulePages[key];
  return { key, label: page.label, href: `#${key}` };
}

function createSession(response: AuthResponse): AuthSession {
  return {
    token: response.token,
    expiresAtUtc: response.expiresAtUtc,
    user: response.user,
  };
}

function clearLocationHash() {
  if (window.location.hash) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}

export default function App() {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("bootstrapping");
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authErrorMessage, setAuthErrorMessage] = useState("");
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
  const bootstrapStartedRef = useRef(false);

  const accessibleModuleKeys = useMemo(
    () => getAccessibleModuleKeys(session?.user ?? null),
    [session]
  );
  const accessibleModulesSet = useMemo(
    () => new Set<ModulePageKey>(accessibleModuleKeys),
    [accessibleModuleKeys]
  );
  const [activePage, setActivePage] = useState<AppPageKey>(() =>
    getPageFromHash(new Set<ModulePageKey>())
  );

  useEffect(() => {
    if (bootstrapStartedRef.current) {
      return;
    }

    bootstrapStartedRef.current = true;

    const bootstrapSession = async () => {
      const storedSession = loadStoredAuthSession();
      if (!storedSession) {
        clearLocationHash();
        setAuthStatus("anonymous");
        return;
      }

      setAccessToken(storedSession.token);

      try {
        const currentUser = await authApi.getCurrentUser();
        const nextSession = {
          ...storedSession,
          user: currentUser,
        };

        saveAuthSession(nextSession);
        setSession(nextSession);
        setAuthStatus(hasBackofficeAccess(currentUser) ? "authenticated" : "forbidden");
      } catch {
        clearAuthSession();
        setAccessToken(null);
        setSession(null);
        clearLocationHash();
        setAuthStatus("anonymous");
      }
    };

    void bootstrapSession();
  }, []);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      return;
    }

    setActivePage(getPageFromHash(accessibleModulesSet));

    const handleHashChange = () => {
      setActivePage(getPageFromHash(accessibleModulesSet));
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [accessibleModulesSet, authStatus]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuthSession();
      setAccessToken(null);
      setSession(null);
      clearLocationHash();
      setAuthStatus("anonymous");
      setAuthErrorMessage("Sesja wygasla. Zaloguj sie ponownie.");
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  const handleLogin = async (login: string, password: string) => {
    setIsSubmittingLogin(true);
    setAuthErrorMessage("");

    try {
      const response = await authApi.login({ login, password });
      const nextSession = createSession(response);

      saveAuthSession(nextSession);
      setAccessToken(nextSession.token);
      setSession(nextSession);
      setAuthStatus(hasBackofficeAccess(nextSession.user) ? "authenticated" : "forbidden");
    } catch {
      clearAuthSession();
      setAccessToken(null);
      setSession(null);
      clearLocationHash();
      setAuthStatus("anonymous");
      setAuthErrorMessage(
        "Nieprawidlowy identyfikator uzytkownika lub nieprawidlowe haslo. Wpisz prawidlowy identyfikator uzytkownika i haslo, a nastepnie sproboj ponownie."
      );
    } finally {
      setIsSubmittingLogin(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setAccessToken(null);
    setSession(null);
    clearLocationHash();
    setAuthStatus("anonymous");
    setAuthErrorMessage("");
  };

  const navigationGroups: NavigationGroup[] = useMemo(() => {
    const groups: NavigationGroup[] = [];
    const addGroup = (key: string, label: string, items: ModulePageKey[]) => {
      const accessibleItems = items.filter((item) => accessibleModulesSet.has(item));
      if (accessibleItems.length === 0) {
        return;
      }

      groups.push({
        key,
        label,
        items: accessibleItems.map(toNavigationItem),
      });
    };

    addGroup("hr", "HR", ["workers"]);
    addGroup("program", "Program", [
      "subjects",
      "courses",
      "students",
      "student-groups",
      "course-groups",
      "lecturers",
      "enrollments",
      "schedule",
      "study-plans",
    ]);
    addGroup("sales", "Sprzedaz", ["buyers", "orders", "order-items", "payments"]);
    addGroup("admin", "Administracja", ["users"]);
    addGroup("settings", "Ustawienia", ["system-parameters"]);
    addGroup("dictionaries", "Slowniki", [
      "categories",
      "departments",
      "job-positions",
      "course-delivery-forms",
      "delivery-modes",
      "universities",
      "field-of-studies",
      "study-languages",
      "study-types",
      "faculties",
      "specializations",
      "lecturer-titles",
      "rooms",
      "schedule-holidays",
      "semesters",
    ]);

    return groups;
  }, [accessibleModulesSet]);

  const navigationItems = useMemo(
    () => accessibleModuleKeys.map(toNavigationItem),
    [accessibleModuleKeys]
  );

  if (authStatus === "bootstrapping") {
    return (
      <div className="auth-screen auth-screen-loading">
        <div className="auth-card auth-card-compact auth-card-loading">
          <div className="auth-loading-indicator" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div className="auth-card-copy">
            <span className="auth-kicker">SklepKursy</span>
            <h1>Przygotowywanie sesji</h1>
            <p>Sprawdzam zapisane logowanie i role uzytkownika.</p>
          </div>
        </div>
      </div>
    );
  }

  if (authStatus === "anonymous") {
    return (
      <LoginPage
        errorMessage={authErrorMessage}
        isSubmitting={isSubmittingLogin}
        onSubmit={handleLogin}
      />
    );
  }

  if (authStatus === "forbidden" && session) {
    return <AccessDeniedPage currentUser={session.user} onLogout={handleLogout} />;
  }

  const currentUser = session!.user;
  const activeView =
    activePage === "home" ? (
      <HomePage navigationItems={navigationItems} />
    ) : (
      modulePages[activePage].render()
    );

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
      currentUserName={currentUser.userName}
      currentUserRolesLabel={
        currentUser.roles.length > 0 ? currentUser.roles.join(", ") : "Brak rol"
      }
      navigationGroups={navigationGroups}
      onLogout={handleLogout}
    >
      {activeView}
    </AppShell>
  );
}
