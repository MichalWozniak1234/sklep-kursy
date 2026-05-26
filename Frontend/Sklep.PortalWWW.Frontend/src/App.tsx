import { useCallback, useEffect, useRef, useState } from "react";
import { setAccessToken } from "@/api/axios";
import AppShell, { type CategoryNavItem, type NavItem } from "@/components/common/AppShell";
import AuthLayout from "@/features/auth/components/AuthLayout";
import LoginPage from "@/features/auth/components/LoginPage";
import RegisterPage from "@/features/auth/components/RegisterPage";
import { authApi } from "@/features/auth/api/authApi";
import type { AuthResponse, AuthSession } from "@/features/auth/types/auth";
import { canManageBuyerProfile, canViewEnrolledCourses } from "@/features/auth/utils/profileState";
import {
  clearAuthSession,
  loadStoredAuthSession,
  saveAuthSession,
} from "@/features/auth/utils/authStorage";
import { refreshAuthSession } from "@/features/auth/utils/sessionHelpers";
import { buyerProfileApi } from "@/features/buyer-profile/api/buyerProfileApi";
import BuyerProfilePage from "@/features/buyer-profile/components/BuyerProfilePage";
import type { CreateMyBuyerProfileRequest } from "@/features/buyer-profile/types/buyerProfile";
import StudentAccountPage from "@/features/student-account/components/StudentAccountPage";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { cartItemFromCourseDetail, cartItemFromCourseListItem } from "@/features/cart/cartMappers";
import { useCart } from "@/features/cart/useCart";
import type { CourseDetail, CourseListItem } from "@/features/courses/types/course";
import { orderApi } from "@/features/orders/api/orderApi";
import { ORDER_STATUS_PAID } from "@/features/orders/types/order";
import CartPage from "@/pages/CartPage";
import CourseDetailPage from "@/pages/CourseDetailPage";
import HomePage from "@/pages/HomePage";
import MyCoursesPage from "@/pages/MyCoursesPage";

type AppPageKey =
  | "home"
  | "courses"
  | "courseDetail"
  | "cart"
  | "login"
  | "register"
  | "buyerProfile"
  | "studentAccount";
type NavSelection = "menu" | "category";

interface AppRoute {
  page: AppPageKey;
  courseId?: number;
}

const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Strona główna", icon: "bi-house-door", href: "#home" },
  { key: "courses", label: "Kursy", icon: "bi-mortarboard", href: "#courses" },
  { key: "cart", label: "Mój koszyk", icon: "bi-cart3", href: "#cart" },
];

const STATIC_CATEGORY_ITEMS: CategoryNavItem[] = [
  { key: "wszystkie", label: "Wszystkie", icon: "bi-grid" },
  { key: "promowane", label: "Promowane", icon: "bi-star" },
];

function getRouteFromHash(): AppRoute {
  const hash = window.location.hash.replace("#", "");

  const courseDetailMatch = hash.match(/^courses\/(\d+)$/);
  if (courseDetailMatch) {
    return { page: "courseDetail", courseId: Number(courseDetailMatch[1]) };
  }

  if (hash === "buyer-profile") {
    return { page: "buyerProfile" };
  }

  if (hash === "student-profile") {
    return { page: "studentAccount" };
  }

  const valid: AppPageKey[] = ["home", "courses", "cart", "login", "register"];
  if (valid.includes(hash as AppPageKey)) {
    return { page: hash as AppPageKey };
  }
  return { page: "home" };
}

function normalizeCategoryKey(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function createSession(response: AuthResponse): AuthSession {
  return {
    token: response.token,
    expiresAtUtc: response.expiresAtUtc,
    user: response.user,
  };
}

function getApiMessage(error: unknown, fallback: string): string {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return fallback;
  }

  const response = (error as { response?: { data?: unknown } }).response;
  const data = response?.data;
  if (typeof data === "object" && data !== null && "message" in data) {
    const message = (data as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(getRouteFromHash);
  const [activeCategoryKey, setActiveCategoryKey] = useState("wszystkie");
  const [navSelection, setNavSelection] = useState<NavSelection>("menu");
  const [searchValue, setSearchValue] = useState("");
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authErrorMessage, setAuthErrorMessage] = useState("");
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
  const [isSubmittingRegister, setIsSubmittingRegister] = useState(false);
  const [isSubmittingBuyerProfile, setIsSubmittingBuyerProfile] = useState(false);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [courseCount, setCourseCount] = useState(0);
  const [categoryItems, setCategoryItems] = useState<CategoryNavItem[]>(STATIC_CATEGORY_ITEMS);
  const [categoryKeyToId, setCategoryKeyToId] = useState<Record<string, number>>({});
  const [categoryLabels, setCategoryLabels] = useState<Record<string, string>>({
    wszystkie: "Wszystkie kursy",
    promowane: "Promowane kursy",
  });
  const pendingCategorySelectionRef = useRef<string | null>(null);
  const lastCourseListPageRef = useRef<AppPageKey>("courses");
  const bootstrapStartedRef = useRef(false);
  const cart = useCart();

  const activePage = activeRoute.page;
  const activeCourseId = activeRoute.courseId;
  const activeSidebarKey =
    navSelection === "category"
      ? activeCategoryKey
      : activePage === "courseDetail"
        ? "courses"
        : activePage;

  useEffect(() => {
    if (bootstrapStartedRef.current) {
      return;
    }

    bootstrapStartedRef.current = true;

    const storedSession = loadStoredAuthSession();
    if (!storedSession) {
      return;
    }

    setAccessToken(storedSession.token);

    const bootstrapSession = async () => {
      try {
        const currentUser = await authApi.getCurrentUser();
        const nextSession = {
          ...storedSession,
          user: currentUser,
        };

        saveAuthSession(nextSession);
        setSession(nextSession);
      } catch {
        clearAuthSession();
        setAccessToken(null);
        setSession(null);
      }
    };

    void bootstrapSession();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const categories = await categoryApi.getCategoryList();
        if (cancelled) {
          return;
        }

        const keyToId: Record<string, number> = {};
        const labels: Record<string, string> = {
          wszystkie: "Wszystkie kursy",
          promowane: "Promowane kursy",
        };
        const dynamicItems: CategoryNavItem[] = categories.map((category) => {
          const key = normalizeCategoryKey(category.name);
          keyToId[key] = category.id;
          labels[key] = category.name;
          return {
            key,
            label: category.name,
            icon: category.icon || "bi-tag",
          };
        });

        setCategoryKeyToId(keyToId);
        setCategoryLabels(labels);
        setCategoryItems([...STATIC_CATEGORY_ITEMS, ...dynamicItems]);
      } catch {
        if (!cancelled) {
          setCategoryItems(STATIC_CATEGORY_ITEMS);
        }
      }
    }

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const pendingCategory = pendingCategorySelectionRef.current;
      if (pendingCategory) {
        pendingCategorySelectionRef.current = null;
        setActiveRoute({ page: "home" });
        setActiveCategoryKey(pendingCategory);
        setNavSelection("category");
        return;
      }

      const route = getRouteFromHash();
      setActiveRoute(route);
      if (route.page === "courseDetail") {
        return;
      }

      setNavSelection("menu");
      setActiveCategoryKey("wszystkie");
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (activePage === "buyerProfile" && !session) {
      setActiveRoute({ page: "login" });
      window.history.replaceState(null, "", "#login");
      return;
    }

    if (activePage === "buyerProfile" && session && !canManageBuyerProfile(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if (activePage === "studentAccount" && !session) {
      setActiveRoute({ page: "login" });
      window.history.replaceState(null, "", "#login");
      return;
    }

    if (activePage === "studentAccount" && session && !session.user.hasStudentProfile) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }
  }, [activePage, session]);

  useEffect(() => {
    if (activePage === "home" || activePage === "courses") {
      lastCourseListPageRef.current = activePage;
    }
  }, [activePage]);

  useEffect(() => {
    if (!cartMessage && !authMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setCartMessage(null);
      setAuthMessage(null);
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [cartMessage, authMessage]);

  const handleNavItemClick = (key: string) => {
    setActiveRoute({ page: key as AppPageKey });
    setNavSelection("menu");
    setActiveCategoryKey("wszystkie");
  };

  const handleCategorySelect = (key: string) => {
    setActiveCategoryKey(key);
    setNavSelection("category");
    setActiveRoute({ page: "home" });

    const currentHash = window.location.hash.replace("#", "");
    if (currentHash !== "home" && currentHash !== "") {
      pendingCategorySelectionRef.current = key;
      window.history.replaceState(null, "", "#home");
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    if (activePage !== "home") {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }
    if (value.trim()) {
      setActiveCategoryKey("wszystkie");
      setNavSelection("menu");
    }
  };

  const handleAddToCart = (course: CourseListItem | CourseDetail) => {
    const cartItem =
      "code" in course
        ? cartItemFromCourseDetail(course)
        : cartItemFromCourseListItem(course);
    const result = cart.addItem(cartItem);

    setCartMessage(result.added ? "Dodano do koszyka" : "Ten kurs jest już w koszyku");
  };

  const redirectAfterAuth = (successMessage: string, user = session?.user) => {
    setAuthMessage(successMessage);

    if (user && canViewEnrolledCourses(user)) {
      setActiveRoute({ page: "courses" });
      setNavSelection("menu");
      window.history.pushState(null, "", "#courses");
      return;
    }

    setActiveRoute({ page: "home" });
    setNavSelection("menu");
    window.history.pushState(null, "", "#home");
  };

  const handleLogin = async (login: string, password: string) => {
    setIsSubmittingLogin(true);
    setAuthErrorMessage("");

    try {
      const response = await authApi.login({ login, password });
      const nextSession = createSession(response);

      saveAuthSession(nextSession);
      setAccessToken(nextSession.token);
      setSession(nextSession);
      redirectAfterAuth("Zalogowano.", nextSession.user);
    } catch (error) {
      clearAuthSession();
      setAccessToken(null);
      setSession(null);
      setAuthErrorMessage(
        getApiMessage(error, "Nie udało się zalogować. Sprawdź dane i spróbuj ponownie.")
      );
    } finally {
      setIsSubmittingLogin(false);
    }
  };

  const handleRegister = async (
    email: string,
    password: string,
    confirmPassword: string
  ) => {
    setIsSubmittingRegister(true);
    setAuthErrorMessage("");

    try {
      const response = await authApi.register({ email, password, confirmPassword });
      const nextSession = createSession(response);

      saveAuthSession(nextSession);
      setAccessToken(nextSession.token);
      setSession(nextSession);
      redirectAfterAuth("Konto utworzone i zalogowano.", nextSession.user);
    } catch (error) {
      clearAuthSession();
      setAccessToken(null);
      setSession(null);
      setAuthErrorMessage(
        getApiMessage(error, "Nie udało się utworzyć konta. Sprawdź dane i spróbuj ponownie.")
      );
    } finally {
      setIsSubmittingRegister(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setAccessToken(null);
    setSession(null);
    setAuthErrorMessage("");
    setAuthMessage("Wylogowano.");
    setActiveRoute({ page: "home" });
    setNavSelection("menu");
    window.history.pushState(null, "", "#home");
  };

  const handleSaveBuyerProfile = async (request: CreateMyBuyerProfileRequest) => {
    if (!session) {
      return;
    }

    setIsSubmittingBuyerProfile(true);
    setAuthErrorMessage("");

    try {
      await buyerProfileApi.createMyProfile(request);
      const nextSession = await refreshAuthSession(session);
      setSession(nextSession);
      setAuthErrorMessage("");
      setAuthMessage("Profil kupującego zapisany.");
    } catch (error) {
      setAuthErrorMessage(
        getApiMessage(error, "Nie udało się zapisać profilu kupującego. Sprawdź dane i spróbuj ponownie.")
      );
    } finally {
      setIsSubmittingBuyerProfile(false);
    }
  };

  const handleCheckout = async () => {
    if (!session || cart.items.length === 0) {
      return;
    }

    setIsSubmittingCheckout(true);
    setCartMessage(null);
    setAuthErrorMessage("");

    try {
      const order = await orderApi.checkout({
        courseIds: cart.items.map((item) => item.id),
      });

      cart.clear();

      let nextSession = session;
      if (order.status === ORDER_STATUS_PAID) {
        nextSession = await refreshAuthSession(session);
        setSession(nextSession);

        const institutionalEmail = nextSession.user.institutionalEmail?.trim();
        if (institutionalEmail) {
          setCartMessage(
            nextSession.user.hasLinkedPortalStudentAccount
              ? `Zamówienie ${order.orderNumber} opłacone. Zaloguj się kontem studenckim (${institutionalEmail}) w zakładce Kursy. Hasło tymczasowe wysłano na ${nextSession.user.email}.`
              : `Zamówienie ${order.orderNumber} opłacone. Mail studencki: ${institutionalEmail}.`
          );
        } else if (nextSession.user.hasLinkedPortalStudentAccount) {
          setCartMessage(
            `Zamówienie ${order.orderNumber} opłacone. Sprawdź e-mail (${nextSession.user.email}) i zaloguj się kontem studenckim, aby zobaczyć kursy w zakładce Kursy.`
          );
        } else {
          setCartMessage(`Zamówienie ${order.orderNumber} zostało opłacone.`);
        }
      } else {
        setCartMessage(
          `Zamówienie ${order.orderNumber} złożone. Oczekuje na płatność (${order.statusLabel.toLowerCase()}).`
        );
      }
    } catch (error) {
      const status =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { status?: number } }).response?.status === "number"
          ? (error as { response: { status: number } }).response.status
          : null;

      if (status === 401) {
        clearAuthSession();
        setAccessToken(null);
        setSession(null);
        setActiveRoute({ page: "login" });
        window.history.pushState(null, "", "#login");
        setAuthErrorMessage("Sesja wygasła. Zaloguj się ponownie, aby złożyć zamówienie.");
        return;
      }

      if (status === 409) {
        setCartMessage(getApiMessage(error, "Nie udało się złożyć zamówienia."));
        return;
      }

      setCartMessage(getApiMessage(error, "Nie udało się złożyć zamówienia. Spróbuj ponownie."));
    } finally {
      setIsSubmittingCheckout(false);
    }
  };

  const handleCoursesCountChange = useCallback((count: number) => {
    setCourseCount(count);
  }, []);

  const handleBackToCourseList = () => {
    const page = lastCourseListPageRef.current;
    setActiveRoute({ page });
    window.history.pushState(null, "", `#${page}`);
  };

  const renderAuthPage = () => {
    if (session) {
      return (
        <AuthLayout>
          <div className="portal-auth-already-logged-in">
            <i className="bi bi-person-check" aria-hidden="true" />
            <p>
              Jesteś zalogowany jako <strong>{session.user.displayName || session.user.email}</strong>.
            </p>
            <a className="portal-auth-submit" href="#courses">
              Przejdź do listy kursów
            </a>
          </div>
        </AuthLayout>
      );
    }

    if (activePage === "login") {
      return (
        <LoginPage
          errorMessage={authErrorMessage}
          isSubmitting={isSubmittingLogin}
          onSubmit={handleLogin}
        />
      );
    }

    return (
      <RegisterPage
        errorMessage={authErrorMessage}
        isSubmitting={isSubmittingRegister}
        onSubmit={handleRegister}
      />
    );
  };

  const renderBuyerProfilePage = () => {
    if (!session || !canManageBuyerProfile(session.user)) {
      return null;
    }

    return (
      <BuyerProfilePage
        defaultContactEmail={session.user.email}
        errorMessage={authErrorMessage}
        hasExistingProfile={session.user.hasBuyerProfile}
        isSubmitting={isSubmittingBuyerProfile}
        onSubmit={handleSaveBuyerProfile}
      />
    );
  };

  const renderPage = () => {
    switch (activePage) {
      case "home":
        return (
          <HomePage
            activeCategoryKey={activeCategoryKey}
            categoryKeyToId={categoryKeyToId}
            categoryLabels={categoryLabels}
            onAddToCart={handleAddToCart}
            onCoursesCountChange={handleCoursesCountChange}
            searchValue={searchValue}
          />
        );
      case "courses":
        if (session && canViewEnrolledCourses(session.user)) {
          return <MyCoursesPage />;
        }

        return (
          <HomePage
            activeCategoryKey={activeCategoryKey}
            categoryKeyToId={categoryKeyToId}
            categoryLabels={categoryLabels}
            onAddToCart={handleAddToCart}
            onCoursesCountChange={handleCoursesCountChange}
            searchValue={searchValue}
          />
        );
      case "courseDetail":
        if (!activeCourseId) {
          return (
            <div className="empty-state">
              <p className="empty-state-title">Nieprawidłowy adres kursu.</p>
              <a className="btn btn-outline" href="#courses">
                Przejdź do listy kursów
              </a>
            </div>
          );
        }

        return (
          <CourseDetailPage
            courseId={activeCourseId}
            onAddToCart={handleAddToCart}
            onBackToList={handleBackToCourseList}
          />
        );
      case "cart":
        return (
          <CartPage
            currentUser={session?.user ?? null}
            items={cart.items}
            isSubmittingCheckout={isSubmittingCheckout}
            onCheckout={handleCheckout}
            onRemoveItem={cart.removeItem}
            total={cart.total}
          />
        );
      case "buyerProfile":
        return renderBuyerProfilePage();
      case "studentAccount":
        if (!session?.user.hasStudentProfile) {
          return null;
        }

        return (
          <StudentAccountPage
            displayName={session.user.displayName || session.user.email}
            institutionalEmail={session.user.institutionalEmail}
            customerLoginEmail={session.user.email}
            isCustomerView={session.user.roles.includes("Customer")}
          />
        );
      default:
        return (
          <div className="empty-state">
            <p className="home-section-subtitle">Strona w budowie.</p>
          </div>
        );
    }
  };

  const isStandalonePage = activePage === "login" || activePage === "register";
  const displayedCourseCount = courseCount;
  const toastMessages = (
    <>
      {cartMessage && (
        <div className="cart-toast" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          {cartMessage}
        </div>
      )}
      {authMessage && (
        <div className="cart-toast" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          {authMessage}
        </div>
      )}
    </>
  );

  if (isStandalonePage) {
    return (
      <>
        {renderAuthPage()}
        {toastMessages}
      </>
    );
  }

  const isStudentCoursesView = Boolean(
    session && canViewEnrolledCourses(session.user) && activePage === "courses"
  );

  return (
    <AppShell
      activeSidebarKey={activeSidebarKey}
      cartCount={cart.count}
      categoryItems={categoryItems}
      courseCount={displayedCourseCount}
      navItems={NAV_ITEMS}
      onCategorySelect={handleCategorySelect}
      onNavItemClick={handleNavItemClick}
      onSearchChange={handleSearchChange}
      searchValue={searchValue}
      account={session?.user ?? null}
      onLogout={handleLogout}
      showCategoryFilters={!isStudentCoursesView}
    >
      {renderPage()}
      {toastMessages}
    </AppShell>
  );
}
