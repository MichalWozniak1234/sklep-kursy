import { useCallback, useEffect, useRef, useState } from "react";
import AppShell, { type CategoryNavItem, type NavItem } from "@/components/common/AppShell";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { cartItemFromCourseDetail, cartItemFromCourseListItem } from "@/features/cart/cartMappers";
import { useCart } from "@/features/cart/useCart";
import type { CourseDetail, CourseListItem } from "@/features/courses/types/course";
import CartPage from "@/pages/CartPage";
import CourseDetailPage from "@/pages/CourseDetailPage";
import HomePage from "@/pages/HomePage";

type AppPageKey = "home" | "courses" | "courseDetail" | "cart" | "login" | "register";
type NavSelection = "menu" | "category";

interface AppRoute {
  page: AppPageKey;
  courseId?: number;
}

const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Strona główna", icon: "bi-house-door", href: "#home" },
  { key: "courses", label: "Kursy", icon: "bi-mortarboard", href: "#courses" },
  { key: "cart", label: "Mój koszyk", icon: "bi-cart3", href: "#cart" },
  { key: "login", label: "Zaloguj się", icon: "bi-person", href: "#login" },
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

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(getRouteFromHash);
  const [activeCategoryKey, setActiveCategoryKey] = useState("wszystkie");
  const [navSelection, setNavSelection] = useState<NavSelection>("menu");
  const [searchValue, setSearchValue] = useState("");
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [courseCount, setCourseCount] = useState(0);
  const [categoryItems, setCategoryItems] = useState<CategoryNavItem[]>(STATIC_CATEGORY_ITEMS);
  const [categoryKeyToId, setCategoryKeyToId] = useState<Record<string, number>>({});
  const [categoryLabels, setCategoryLabels] = useState<Record<string, string>>({
    wszystkie: "Wszystkie kursy",
    promowane: "Promowane kursy",
  });
  const pendingCategorySelectionRef = useRef<string | null>(null);
  const lastCourseListPageRef = useRef<AppPageKey>("courses");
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
    if (activePage === "home" || activePage === "courses") {
      lastCourseListPageRef.current = activePage;
    }
  }, [activePage]);

  useEffect(() => {
    if (!cartMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setCartMessage(null);
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [cartMessage]);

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

  const handleCoursesCountChange = useCallback((count: number) => {
    setCourseCount(count);
  }, []);

  const handleBackToCourseList = () => {
    const page = lastCourseListPageRef.current;
    setActiveRoute({ page });
    window.history.pushState(null, "", `#${page}`);
  };

  const renderPage = () => {
    switch (activePage) {
      case "home":
      case "courses":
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
            items={cart.items}
            onRemoveItem={cart.removeItem}
            total={cart.total}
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

  const displayedCourseCount = courseCount;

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
    >
      {renderPage()}
      {cartMessage && (
        <div className="cart-toast" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          {cartMessage}
        </div>
      )}
    </AppShell>
  );
}
