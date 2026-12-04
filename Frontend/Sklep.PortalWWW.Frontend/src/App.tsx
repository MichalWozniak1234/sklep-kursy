import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { registerSessionUpdater, setAccessToken } from "@/api/axios";
import { type CategoryNavItem } from "@/components/common/AppShell";
import AuthLayout from "@/features/auth/components/AuthLayout";
import LoginPage from "@/features/auth/components/LoginPage";
import RegisterPage from "@/features/auth/components/RegisterPage";
import { authApi } from "@/features/auth/api/authApi";
import type { AuthSession, CurrentUser } from "@/features/auth/types/auth";
import { canManageBuyerProfile, canViewEmployeeCourses, canViewEnrolledCourses, canViewMyCourses } from "@/features/auth/utils/profileState";
import {
  clearAuthSession,
  loadStoredAuthSession,
  saveAuthSession,
} from "@/features/auth/utils/authStorage";
import {
  buildMobileAuthHash,
  getMobileLoginParamsFromHash,
  redirectToMobileCallback,
  type MobileLoginParams,
} from "@/features/auth/utils/mobileAuthFlow";
import { createAuthSession } from "@/features/auth/utils/authSession";
import { refreshAuthUser, hydrateAuthSession } from "@/features/auth/utils/sessionHelpers";
import { buyerProfileApi } from "@/features/buyer-profile/api/buyerProfileApi";
import BuyerProfilePage from "@/features/buyer-profile/components/BuyerProfilePage";
import type { CreateMyBuyerProfileRequest } from "@/features/buyer-profile/types/buyerProfile";
import StudentAccountPage from "@/features/student-account/components/StudentAccountPage";
import StudentPaymentsPage from "@/features/student-payments/StudentPaymentsPage";
import MyProfilePage from "@/features/account/components/MyProfilePage";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { bootstrapLessonHourMinutes } from "@/features/schedule/api/scheduleSettingsApi";
import { cartItemFromCourseDetail, cartItemFromCourseListItem } from "@/features/cart/cartMappers";
import { useCart } from "@/features/cart/useCart";
import type { CourseDetail, CourseListItem } from "@/features/courses/types/course";
import { orderApi } from "@/features/orders/api/orderApi";
import {
  ORDER_STATUS_PAID,
  PAYMENT_STATUS_PENDING,
  PAYMENT_STATUS_SUCCEEDED,
} from "@/features/orders/types/order";
import {
  buildOrderConfirmationHash,
  getCheckoutReturnFromLocation,
  syncCheckoutReturnUrl,
  type CheckoutStatus,
} from "@/features/orders/utils/orderConfirmation";
import CartPage from "@/pages/CartPage";
import OrderConfirmationPage from "@/pages/OrderConfirmationPage";
import CourseDetailPage from "@/pages/CourseDetailPage";
import HomePage from "@/pages/HomePage";
import MyCoursesPage from "@/pages/MyCoursesPage";
import MyCourseDetailPage from "@/pages/MyCourseDetailPage";
import LecturerMyCoursesPage from "@/features/lecturer-courses/pages/LecturerMyCoursesPage";
import LecturerMyCourseDetailPage from "@/features/lecturer-courses/pages/LecturerMyCourseDetailPage";
import LecturerCourseMeetingsPage from "@/features/lecturer-courses/pages/LecturerCourseMeetingsPage";
import LecturerMeetingAttendancePage from "@/features/lecturer-courses/pages/LecturerMeetingAttendancePage";
import LecturerCourseTasksPage from "@/features/lecturer-courses/pages/LecturerCourseTasksPage";
import LecturerCourseTaskSubmissionsPage from "@/features/lecturer-courses/pages/LecturerCourseTaskSubmissionsPage";
import LecturerTestsPage from "@/features/lecturer-courses/pages/LecturerTestsPage";
import StudentCourseTasksPage from "@/features/my-courses/pages/StudentCourseTasksPage";
import StudentTaskDetailPage from "@/features/my-courses/pages/StudentTaskDetailPage";
import StudentTasksGlobalPage from "@/features/my-courses/pages/StudentTasksGlobalPage";
import StudentTestsGlobalPage from "@/features/my-courses/pages/StudentTestsGlobalPage";
import StudentCourseMeetingsPage from "@/features/my-courses/pages/StudentCourseMeetingsPage";
import StudentCourseJournalPage from "@/features/my-courses/pages/StudentCourseJournalPage";
import StudentMeetingDetailPage from "@/features/my-courses/pages/StudentMeetingDetailPage";
import LecturerCourseJournalPage from "@/features/lecturer-courses/pages/LecturerCourseJournalPage";
import LecturerCourseFinalGradesPage from "@/features/lecturer-courses/pages/LecturerCourseFinalGradesPage";
import LecturerCourseSyllabusPage from "@/features/lecturer-courses/pages/LecturerCourseSyllabusPage";
import CourseMaterialsPage from "@/features/course-materials/pages/CourseMaterialsPage";
import StudentFinalGradesPage from "@/features/my-courses/pages/StudentFinalGradesPage";
import StudentStudyPlansListPage from "@/features/study-plans/pages/StudentStudyPlansListPage";
import StudentStudyPlanDetailPage from "@/features/study-plans/pages/StudentStudyPlanDetailPage";
import PortalSchedulePage from "@/features/schedule/pages/PortalSchedulePage";
import NotificationsPage from "@/features/notifications/pages/NotificationsPage";
import ZoneHomePage from "@/pages/ZoneHomePage";
import AdminLayout from "@/layouts/AdminLayout";
import CustomerLayout from "@/layouts/CustomerLayout";
import EmployeeLayout from "@/layouts/EmployeeLayout";
import PublicLayout from "@/layouts/PublicLayout";
import StudentLayout from "@/layouts/StudentLayout";
import MarketingAnnouncementsPage from "@/features/portal-content/pages/MarketingAnnouncementsPage";
import MarketingNewsPage from "@/features/portal-content/pages/MarketingNewsPage";
import PublicNewsDetailPage from "@/features/portal-content/pages/PublicNewsDetailPage";
import PublicNewsPage from "@/features/portal-content/pages/PublicNewsPage";
import UserAnnouncementsPage from "@/features/portal-content/pages/UserAnnouncementsPage";
import { canManagePortalContent } from "@/features/auth/utils/portalFunctions";
import type { PortalLayoutProps } from "@/layouts/PortalLayoutProps";

type AppPageKey =
  | "home"
  | "shop"
  | "myCourses"
  | "myCourseDetail"
  | "lecturerCourseMeetings"
  | "lecturerMeetingAttendance"
  | "courseTasks"
  | "courseMaterials"
  | "studentTaskDetail"
  | "lecturerTaskSubmissions"
  | "studentTasks"
  | "studentGrades"
  | "myTests"
  | "notifications"
  | "announcements"
  | "news"
  | "newsDetail"
  | "studyPlans"
  | "studyPlanDetail"
  | "schedule"
  | "courseFinalGrades"
  | "courseSyllabus"
  | "lecturerTests"
  | "courseJournal"
  | "courseDetail"
  | "cart"
  | "orderConfirmation"
  | "login"
  | "register"
  | "buyerProfile"
  | "studentAccount"
  | "studentPayments"
  | "myProfile"
  | "marketingAnnouncements"
  | "marketingNews";
type NavSelection = "menu" | "category";

interface AppRoute {
  page: AppPageKey;
  courseId?: number;
  meetingId?: number;
  taskId?: number;
  announcementId?: number;
  newsArticleId?: number;
  deliveryId?: number;
  planId?: number;
  gradesView?: "semester" | "plan";
  orderNumber?: string;
  checkoutStatus?: CheckoutStatus;
}

const STATIC_CATEGORY_ITEMS: CategoryNavItem[] = [
  { key: "wszystkie", label: "Wszystkie", icon: "bi-grid" },
  { key: "promowane", label: "Promowane", icon: "bi-star" },
];

function getRouteFromHash(): AppRoute {
  const checkoutReturn = getCheckoutReturnFromLocation();
  if (checkoutReturn) {
    syncCheckoutReturnUrl(checkoutReturn.orderNumber, checkoutReturn.checkoutStatus);
    return {
      page: "orderConfirmation",
      orderNumber: checkoutReturn.orderNumber,
      checkoutStatus: checkoutReturn.checkoutStatus,
    };
  }

  const hash = window.location.hash.replace("#", "");
  const [path, queryString] = hash.split("?");
  const queryParams = new URLSearchParams(queryString ?? "");
  const deliveryIdParam = queryParams.get("deliveryId");
  const deliveryId = deliveryIdParam ? Number(deliveryIdParam) : undefined;

  const courseDetailMatch = path.match(/^courses\/(\d+)$/);
  if (courseDetailMatch) {
    return { page: "courseDetail", courseId: Number(courseDetailMatch[1]) };
  }

  if (path === "buyer-profile") {
    return { page: "buyerProfile" };
  }

  if (path === "student-profile") {
    return { page: "studentAccount" };
  }

  if (path === "student-payments") {
    return { page: "studentPayments" };
  }

  if (path === "my-profile") {
    return { page: "myProfile" };
  }

  if (path === "courses") {
    return { page: "shop" };
  }

  if (path === "my-courses") {
    return { page: "myCourses" };
  }

  const lecturerMeetingAttendanceMatch = path.match(/^my-courses\/(\d+)\/meetings\/(\d+)$/);
  if (lecturerMeetingAttendanceMatch) {
    return {
      page: "lecturerMeetingAttendance",
      courseId: Number(lecturerMeetingAttendanceMatch[1]),
      meetingId: Number(lecturerMeetingAttendanceMatch[2]),
      deliveryId: Number.isFinite(deliveryId) ? deliveryId : undefined,
    };
  }

  const lecturerCourseMeetingsMatch = path.match(/^my-courses\/(\d+)\/meetings$/);
  if (lecturerCourseMeetingsMatch) {
    return {
      page: "lecturerCourseMeetings",
      courseId: Number(lecturerCourseMeetingsMatch[1]),
      deliveryId: Number.isFinite(deliveryId) ? deliveryId : undefined,
    };
  }

  const courseJournalMatch = path.match(/^my-courses\/(\d+)\/journal$/);
  if (courseJournalMatch) {
    return {
      page: "courseJournal",
      courseId: Number(courseJournalMatch[1]),
      deliveryId: Number.isFinite(deliveryId) ? deliveryId : undefined,
    };
  }

  const lecturerTaskSubmissionsMatch = path.match(/^my-courses\/(\d+)\/tasks\/(\d+)\/submissions$/);
  if (lecturerTaskSubmissionsMatch) {
    return {
      page: "lecturerTaskSubmissions",
      courseId: Number(lecturerTaskSubmissionsMatch[1]),
      taskId: Number(lecturerTaskSubmissionsMatch[2]),
      deliveryId: Number.isFinite(deliveryId) ? deliveryId : undefined,
    };
  }

  const studentTaskDetailMatch = path.match(/^my-courses\/(\d+)\/tasks\/(\d+)$/);
  if (studentTaskDetailMatch) {
    return {
      page: "studentTaskDetail",
      courseId: Number(studentTaskDetailMatch[1]),
      taskId: Number(studentTaskDetailMatch[2]),
      deliveryId: Number.isFinite(deliveryId) ? deliveryId : undefined,
    };
  }

  const courseTasksMatch = path.match(/^my-courses\/(\d+)\/tasks$/);
  if (courseTasksMatch) {
    return {
      page: "courseTasks",
      courseId: Number(courseTasksMatch[1]),
      deliveryId: Number.isFinite(deliveryId) ? deliveryId : undefined,
    };
  }

  const courseMaterialsMatch = path.match(/^my-courses\/(\d+)\/materials$/);
  if (courseMaterialsMatch) {
    return {
      page: "courseMaterials",
      courseId: Number(courseMaterialsMatch[1]),
      deliveryId: Number.isFinite(deliveryId) ? deliveryId : undefined,
    };
  }

  if (path === "student-tasks") {
    return { page: "studentTasks" };
  }

  if (path === "my-tests") {
    return { page: "myTests" };
  }

  if (path === "notifications") {
    return { page: "notifications" };
  }

  if (path === "announcements") {
    return { page: "announcements" };
  }

  if (path === "news") {
    return { page: "news" };
  }

  const newsDetailMatch = path.match(/^news\/(\d+)$/);
  if (newsDetailMatch) {
    return {
      page: "newsDetail",
      newsArticleId: Number(newsDetailMatch[1]),
    };
  }

  const announcementDetailMatch = path.match(/^announcements\/(\d+)$/);
  if (announcementDetailMatch) {
    return {
      page: "announcements",
      announcementId: Number(announcementDetailMatch[1]),
    };
  }

  if (path === "student-grades/plan") {
    return { page: "studentGrades", gradesView: "plan" };
  }

  if (path === "student-grades") {
    return { page: "studentGrades", gradesView: "semester" };
  }

  if (path === "marketing/announcements") {
    return { page: "marketingAnnouncements" };
  }

  if (path === "marketing/news") {
    return { page: "marketingNews" };
  }

  const studyPlanDetailMatch = path.match(/^study-plans\/(\d+)$/);
  if (studyPlanDetailMatch) {
    return { page: "studyPlanDetail", planId: Number(studyPlanDetailMatch[1]) };
  }

  if (path === "study-plans") {
    return { page: "studyPlans" };
  }

  const courseFinalGradesMatch = path.match(/^my-courses\/(\d+)\/final-grades$/);
  if (courseFinalGradesMatch) {
    return {
      page: "courseFinalGrades",
      courseId: Number(courseFinalGradesMatch[1]),
    };
  }

  const courseSyllabusMatch = path.match(/^my-courses\/(\d+)\/syllabus$/);
  if (courseSyllabusMatch) {
    return {
      page: "courseSyllabus",
      courseId: Number(courseSyllabusMatch[1]),
    };
  }

  if (path === "tests") {
    return { page: "lecturerTests" };
  }

  if (path === "schedule") {
    return { page: "schedule" };
  }

  const myCourseDetailMatch = path.match(/^my-courses\/(\d+)$/);
  if (myCourseDetailMatch) {
    return { page: "myCourseDetail", courseId: Number(myCourseDetailMatch[1]) };
  }

  const valid: AppPageKey[] = ["home", "shop", "cart", "login", "register"];
  if (valid.includes(path as AppPageKey)) {
    return { page: path as AppPageKey };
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

function userHasRole(user: CurrentUser | null | undefined, role: string): boolean {
  return Boolean(user?.roles.includes(role));
}

function getPrimaryScheduleScope(user: CurrentUser): "Student" | "Employee" {
  if (user.portalZone === "Employee" || (!canViewEnrolledCourses(user) && canViewEmployeeCourses(user))) {
    return "Employee";
  }

  return "Student";
}

function getPortalLayout(user: CurrentUser | null): ComponentType<PortalLayoutProps> {
  if (!user) {
    return PublicLayout;
  }

  if (user.portalZone === "Student" || userHasRole(user, "Student")) {
    return StudentLayout;
  }

  if (user.portalZone === "Admin" || userHasRole(user, "Admin")) {
    return AdminLayout;
  }

  if (user.portalZone === "Employee" || userHasRole(user, "Employee")) {
    return EmployeeLayout;
  }

  if (user.portalZone === "Customer" || userHasRole(user, "Customer")) {
    return CustomerLayout;
  }

  return PublicLayout;
}

function getInitialAuthSession(): AuthSession | null {
  const storedSession = loadStoredAuthSession();
  if (storedSession?.token) {
    setAccessToken(storedSession.token);
  }

  return storedSession;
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
  const [isRefreshingCheckoutSession, setIsRefreshingCheckoutSession] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(getInitialAuthSession);
  const [mobileLoginParams, setMobileLoginParams] = useState<MobileLoginParams | null>(
    getMobileLoginParamsFromHash
  );
  const [courseCount, setCourseCount] = useState(0);
  const [categoryItems, setCategoryItems] = useState<CategoryNavItem[]>(STATIC_CATEGORY_ITEMS);
  const [categoryKeyToId, setCategoryKeyToId] = useState<Record<string, number>>({});
  const [categoryLabels, setCategoryLabels] = useState<Record<string, string>>({
    wszystkie: "Wszystkie kursy",
    promowane: "Promowane kursy",
  });
  const pendingCategorySelectionRef = useRef<string | null>(null);
  const lastCourseListPageRef = useRef<AppPageKey>("shop");
  const bootstrapStartedRef = useRef(false);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const cart = useCart();

  const activePage = activeRoute.page;
  const activeCourseId = activeRoute.courseId;
  const activeMeetingId = activeRoute.meetingId;
  const activeTaskId = activeRoute.taskId;
  const activeAnnouncementId = activeRoute.announcementId;
  const activeNewsArticleId = activeRoute.newsArticleId;
  const activeDeliveryId = activeRoute.deliveryId;
  const activePlanId = activeRoute.planId;
  const activeGradesView = activeRoute.gradesView ?? "semester";
  const activeSidebarKey =
    navSelection === "category"
      ? activeCategoryKey
      : activePage === "courseDetail"
        ? "shop"
        : activePage === "studyPlanDetail"
          ? "studyPlans"
          : activePage === "newsDetail"
            ? "news"
          : activePage === "orderConfirmation"
            ? "cart"
          : activePage === "myCourseDetail" ||
            activePage === "lecturerCourseMeetings" ||
            activePage === "lecturerMeetingAttendance" ||
            activePage === "courseJournal" ||
            activePage === "courseFinalGrades" ||
            activePage === "courseSyllabus" ||
            activePage === "courseTasks" ||
            activePage === "courseMaterials" ||
            activePage === "studentTaskDetail" ||
            activePage === "lecturerTaskSubmissions"
          ? "myCourses"
          : activePage;

  useEffect(() => {
    registerSessionUpdater(setSession);
    return () => registerSessionUpdater(null);
  }, []);

  useEffect(() => {
    if (bootstrapStartedRef.current) {
      return;
    }

    bootstrapStartedRef.current = true;

    const initialMobileLoginParams = getMobileLoginParamsFromHash();
    if (initialMobileLoginParams) {
      clearAuthSession();
      setAccessToken(null);
      setSession(null);
      setMobileLoginParams(initialMobileLoginParams);
      return;
    }

    const storedSession = loadStoredAuthSession();
    if (!storedSession) {
      return;
    }

    const bootstrapSession = async () => {
      try {
        const nextSession = await hydrateAuthSession(storedSession);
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
    void bootstrapLessonHourMinutes();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const pendingCategory = pendingCategorySelectionRef.current;
      if (pendingCategory) {
        pendingCategorySelectionRef.current = null;
        setActiveRoute({ page: "shop" });
        setActiveCategoryKey(pendingCategory);
        setNavSelection("category");
        return;
      }

      const route = getRouteFromHash();
      const nextMobileLoginParams = getMobileLoginParamsFromHash();
      if (nextMobileLoginParams) {
        setMobileLoginParams(nextMobileLoginParams);
      } else if (route.page !== "login" && route.page !== "register") {
        setMobileLoginParams(null);
      }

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

    if (activePage === "myCourses" && session && !canViewMyCourses(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if ((activePage === "myCourses" || activePage === "myCourseDetail") && !session) {
      setActiveRoute({ page: "login" });
      window.history.replaceState(null, "", "#login");
      return;
    }

    if (
      (activePage === "lecturerCourseMeetings" ||
        activePage === "lecturerMeetingAttendance" ||
        activePage === "courseJournal" ||
        activePage === "courseFinalGrades" ||
        activePage === "courseSyllabus" ||
        activePage === "courseTasks" ||
        activePage === "courseMaterials" ||
        activePage === "studentTaskDetail" ||
        activePage === "lecturerTaskSubmissions") &&
      !session
    ) {
      setActiveRoute({ page: "login" });
      window.history.replaceState(null, "", "#login");
      return;
    }

    if ((activePage === "studentTasks" || activePage === "studentPayments" || activePage === "studentGrades" || activePage === "myTests" || activePage === "studyPlans" || activePage === "studyPlanDetail" || activePage === "lecturerTests" || activePage === "announcements" || activePage === "notifications" || activePage === "news" || activePage === "newsDetail") && !session) {
      setActiveRoute({ page: "login" });
      window.history.replaceState(null, "", "#login");
      return;
    }

    if (activePage === "schedule" && !session) {
      setActiveRoute({ page: "login" });
      window.history.replaceState(null, "", "#login");
      return;
    }

    if (activePage === "studentGrades" && session && !canViewEnrolledCourses(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if ((activePage === "studyPlans" || activePage === "studyPlanDetail") && session && !canViewEnrolledCourses(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if ((activePage === "studentTasks" || activePage === "myTests") && session && !canViewEnrolledCourses(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if (activePage === "lecturerTests" && session && !canViewEmployeeCourses(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if (activePage === "schedule" && session && !canViewMyCourses(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if (activePage === "myCourseDetail" && session && !canViewMyCourses(session.user)) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if (
      (activePage === "lecturerCourseMeetings" ||
        activePage === "lecturerMeetingAttendance" ||
        activePage === "courseJournal" ||
        activePage === "courseFinalGrades" ||
        activePage === "courseSyllabus" ||
        activePage === "courseTasks" ||
        activePage === "courseMaterials" ||
        activePage === "studentTaskDetail" ||
        activePage === "lecturerTaskSubmissions") &&
      session &&
      !canViewEmployeeCourses(session.user) &&
      !canViewEnrolledCourses(session.user)
    ) {
      setActiveRoute({ page: "home" });
      window.history.replaceState(null, "", "#home");
    }

    if (activePage === "myProfile" && !session) {
      setActiveRoute({ page: "login" });
      window.history.replaceState(null, "", "#login");
    }
  }, [activePage, session]);

  useEffect(() => {
    if (activePage === "shop") {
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

  useEffect(() => {
    if (activePage !== "orderConfirmation" || activeRoute.checkoutStatus !== "success") {
      setIsRefreshingCheckoutSession(false);
      return;
    }

    const currentSession = sessionRef.current;
    if (!currentSession) {
      setIsRefreshingCheckoutSession(false);
      return;
    }

    let cancelled = false;
    setIsRefreshingCheckoutSession(true);

    void (async () => {
      try {
        const nextSession = await refreshAuthUser(currentSession);
        if (!cancelled) {
          setSession(nextSession);
        }
      } catch {
        // Keep the current session if refresh after payment fails.
      } finally {
        if (!cancelled) {
          setIsRefreshingCheckoutSession(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activePage, activeRoute.checkoutStatus, activeRoute.orderNumber]);

  const handleNavItemClick = (key: string) => {
    setActiveRoute({ page: key as AppPageKey });
    setNavSelection("menu");
    setActiveCategoryKey("wszystkie");
  };

  const handleCategorySelect = (key: string) => {
    setActiveCategoryKey(key);
    setNavSelection("category");
    setActiveRoute({ page: "shop" });

    const currentHash = window.location.hash.replace("#", "");
    if (currentHash !== "shop") {
      pendingCategorySelectionRef.current = key;
      window.history.replaceState(null, "", "#shop");
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    if (activePage !== "shop") {
      setActiveRoute({ page: "shop" });
      window.history.replaceState(null, "", "#shop");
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

  const redirectAfterAuth = (successMessage: string) => {
    setAuthMessage(successMessage);

    setActiveRoute({ page: "home" });
    setNavSelection("menu");
    window.history.pushState(null, "", "#home");
  };

  const handleLogin = async (login: string, password: string) => {
    setIsSubmittingLogin(true);
    setAuthErrorMessage("");

    try {
      const response = await authApi.login({ login, password });
      const nextSession = createAuthSession(response);

      saveAuthSession(nextSession);
      setAccessToken(nextSession.token);
      setSession(nextSession);

      if (mobileLoginParams) {
        await redirectToMobileCallback(mobileLoginParams);
        return;
      }

      redirectAfterAuth("Zalogowano.");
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
      const nextSession = createAuthSession(response);

      saveAuthSession(nextSession);
      setAccessToken(nextSession.token);
      setSession(nextSession);

      if (mobileLoginParams) {
        await redirectToMobileCallback(mobileLoginParams);
        return;
      }

      redirectAfterAuth("Konto utworzone i zalogowano.");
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

  const handleLogout = async () => {
    const storedSession = loadStoredAuthSession();
    if (storedSession?.refreshToken) {
      try {
        await authApi.logout({ refreshToken: storedSession.refreshToken });
      } catch {
        // Ignore logout errors — local session is cleared anyway.
      }
    }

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
      const nextSession = await refreshAuthUser(session);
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

  const navigateToOrderConfirmation = (orderNumber: string, status: CheckoutStatus) => {
    setActiveRoute({ page: "orderConfirmation", orderNumber, checkoutStatus: status });
    setNavSelection("menu");
    window.history.pushState(null, "", buildOrderConfirmationHash(orderNumber, status));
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

      if (order.paymentRedirectUrl && order.paymentStatus === PAYMENT_STATUS_PENDING) {
        window.location.href = order.paymentRedirectUrl;
        return;
      }

      const confirmationStatus: CheckoutStatus =
        order.status === ORDER_STATUS_PAID || order.paymentStatus === PAYMENT_STATUS_SUCCEEDED
          ? "success"
          : "pending";

      navigateToOrderConfirmation(order.orderNumber, confirmationStatus);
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

  const handleBackToMyCourses = () => {
    setActiveRoute({ page: "myCourses" });
    window.history.pushState(null, "", "#my-courses");
  };

  const handleBackToLecturerCourse = (courseId: number) => {
    setActiveRoute({ page: "myCourseDetail", courseId });
    window.history.pushState(null, "", `#my-courses/${courseId}`);
  };

  const handleBackToLecturerMeetings = (courseId: number, deliveryId?: number) => {
    const deliveryQuery = deliveryId ? `?deliveryId=${deliveryId}` : "";
    setActiveRoute({ page: "lecturerCourseMeetings", courseId, deliveryId });
    window.history.pushState(null, "", `#my-courses/${courseId}/meetings${deliveryQuery}`);
  };

  const handleBackToCourseTasks = (courseId: number, deliveryId?: number) => {
    const deliveryQuery = deliveryId ? `?deliveryId=${deliveryId}` : "";
    setActiveRoute({ page: "courseTasks", courseId, deliveryId });
    window.history.pushState(null, "", `#my-courses/${courseId}/tasks${deliveryQuery}`);
  };

  const handleOpenTaskSubmissions = (courseId: number, taskId: number, deliveryId?: number) => {
    const deliveryQuery = deliveryId ? `?deliveryId=${deliveryId}` : "";
    setActiveRoute({ page: "lecturerTaskSubmissions", courseId, taskId, deliveryId });
    window.history.pushState(
      null,
      "",
      `#my-courses/${courseId}/tasks/${taskId}/submissions${deliveryQuery}`,
    );
  };

  const renderAuthPage = () => {
    if (session && !mobileLoginParams) {
      return (
        <AuthLayout>
          <div className="portal-auth-already-logged-in">
            <i className="bi bi-person-check" aria-hidden="true" />
            <p>
              Jesteś zalogowany jako <strong>{session.user.displayName || session.user.email}</strong>.
            </p>
            <a className="portal-auth-submit" href="#home">
              Przejdź do swojej strefy
            </a>
          </div>
        </AuthLayout>
      );
    }

    const mobileRegisterHref = mobileLoginParams
      ? buildMobileAuthHash("register", mobileLoginParams)
      : "#register";
    const mobileLoginHref = mobileLoginParams
      ? buildMobileAuthHash("login", mobileLoginParams)
      : "#login";

    if (activePage === "login") {
      return (
        <LoginPage
          errorMessage={authErrorMessage}
          isSubmitting={isSubmittingLogin}
          registerHref={mobileRegisterHref}
          onSubmit={handleLogin}
        />
      );
    }

    return (
      <RegisterPage
        errorMessage={authErrorMessage}
        isSubmitting={isSubmittingRegister}
        loginHref={mobileLoginHref}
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
        if (session) {
          return <ZoneHomePage cartCount={cart.count} courseCount={courseCount} user={session.user} />;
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
      case "shop":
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
      case "myCourses":
        if (session && canViewEnrolledCourses(session.user)) {
          return <MyCoursesPage />;
        }

        if (session && canViewEmployeeCourses(session.user)) {
          return <LecturerMyCoursesPage />;
        }

        return null;
      case "myCourseDetail":
        if (session && canViewEnrolledCourses(session.user) && activeCourseId) {
          return (
            <MyCourseDetailPage courseId={activeCourseId} onBackToList={handleBackToMyCourses} />
          );
        }

        if (session && canViewEmployeeCourses(session.user) && activeCourseId) {
          return (
            <LecturerMyCourseDetailPage
              courseId={activeCourseId}
              onBackToList={handleBackToMyCourses}
            />
          );
        }

        return null;
      case "lecturerCourseMeetings":
        if (session && canViewEnrolledCourses(session.user) && activeCourseId) {
          return (
            <StudentCourseMeetingsPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        if (session && canViewEmployeeCourses(session.user) && activeCourseId) {
          return (
            <LecturerCourseMeetingsPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        return null;
      case "courseTasks":
        if (session && canViewEnrolledCourses(session.user) && activeCourseId) {
          return (
            <StudentCourseTasksPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        if (session && canViewEmployeeCourses(session.user) && activeCourseId) {
          return (
            <LecturerCourseTasksPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
              onOpenTaskSubmissions={handleOpenTaskSubmissions}
            />
          );
        }

        return null;
      case "courseMaterials":
        if (session && canViewEnrolledCourses(session.user) && activeCourseId) {
          return (
            <CourseMaterialsPage
              canManage={false}
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        if (session && canViewEmployeeCourses(session.user) && activeCourseId) {
          return (
            <CourseMaterialsPage
              canManage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        return null;
      case "lecturerTaskSubmissions":
        if (session && canViewEmployeeCourses(session.user) && activeCourseId && activeTaskId) {
          return (
            <LecturerCourseTaskSubmissionsPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              taskId={activeTaskId}
              onBackToTasks={() => handleBackToCourseTasks(activeCourseId, activeDeliveryId)}
            />
          );
        }

        return null;
      case "studentTaskDetail":
        if (
          session &&
          canViewEnrolledCourses(session.user) &&
          activeCourseId &&
          activeTaskId
        ) {
          return (
            <StudentTaskDetailPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToTasks={() => handleBackToCourseTasks(activeCourseId, activeDeliveryId)}
              taskId={activeTaskId}
            />
          );
        }

        return null;
      case "studentTasks":
        if (session && canViewEnrolledCourses(session.user)) {
          return <StudentTasksGlobalPage />;
        }

        return null;
      case "studentPayments":
        if (session?.user.hasStudentProfile) {
          return <StudentPaymentsPage />;
        }

        return null;
      case "myTests":
        if (session && canViewEnrolledCourses(session.user)) {
          return <StudentTestsGlobalPage />;
        }

        return null;
      case "notifications":
        if (session) {
          return <NotificationsPage />;
        }

        return null;
      case "announcements":
        if (session) {
          return <UserAnnouncementsPage activeAnnouncementId={activeAnnouncementId} />;
        }

        return null;
      case "news":
        if (session) {
          return <PublicNewsPage />;
        }

        return null;
      case "newsDetail":
        if (session && activeNewsArticleId) {
          return <PublicNewsDetailPage articleId={activeNewsArticleId} />;
        }

        return null;
      case "studentGrades":
        if (session && canViewEnrolledCourses(session.user)) {
          return <StudentFinalGradesPage viewMode={activeGradesView} />;
        }

        return null;
      case "studyPlans":
        if (session && canViewEnrolledCourses(session.user)) {
          return <StudentStudyPlansListPage />;
        }

        return null;
      case "studyPlanDetail":
        if (session && canViewEnrolledCourses(session.user) && activePlanId) {
          return <StudentStudyPlanDetailPage planId={activePlanId} />;
        }

        return null;
      case "courseFinalGrades":
        if (session && canViewEmployeeCourses(session.user) && activeCourseId) {
          return (
            <LecturerCourseFinalGradesPage
              courseId={activeCourseId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        return null;
      case "courseSyllabus":
        if (session && canViewEmployeeCourses(session.user) && activeCourseId) {
          return (
            <LecturerCourseSyllabusPage
              courseId={activeCourseId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        return null;
      case "lecturerTests":
        if (session && canViewEmployeeCourses(session.user)) {
          return <LecturerTestsPage />;
        }

        return null;
      case "schedule":
        if (session && canViewMyCourses(session.user)) {
          return (
            <PortalSchedulePage defaultScope={getPrimaryScheduleScope(session.user)} />
          );
        }

        return null;
      case "courseJournal":
        if (session && canViewEnrolledCourses(session.user) && activeCourseId) {
          return (
            <StudentCourseJournalPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        if (session && canViewEmployeeCourses(session.user) && activeCourseId) {
          return (
            <LecturerCourseJournalPage
              courseId={activeCourseId}
              deliveryId={activeDeliveryId}
              onBackToCourse={() => handleBackToLecturerCourse(activeCourseId)}
            />
          );
        }

        return null;
      case "lecturerMeetingAttendance":
        if (
          session &&
          canViewEnrolledCourses(session.user) &&
          activeCourseId &&
          activeMeetingId
        ) {
          return (
            <StudentMeetingDetailPage
              courseId={activeCourseId}
              meetingId={activeMeetingId}
              onBackToMeetings={() =>
                handleBackToLecturerMeetings(activeCourseId, activeDeliveryId)
              }
            />
          );
        }

        if (
          session &&
          canViewEmployeeCourses(session.user) &&
          activeCourseId &&
          activeMeetingId
        ) {
          return (
            <LecturerMeetingAttendancePage
              courseId={activeCourseId}
              meetingId={activeMeetingId}
              onBackToMeetings={() =>
                handleBackToLecturerMeetings(activeCourseId, activeDeliveryId)
              }
            />
          );
        }

        return null;
      case "courseDetail":
        if (!activeCourseId) {
          return (
            <div className="empty-state">
              <p className="empty-state-title">Nieprawidłowy adres kursu.</p>
              <a className="btn btn-outline" href="#shop">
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
      case "orderConfirmation":
        return (
          <OrderConfirmationPage
            currentUser={session?.user ?? null}
            isRefreshing={isRefreshingCheckoutSession}
            orderNumber={activeRoute.orderNumber}
            status={activeRoute.checkoutStatus ?? "success"}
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
      case "myProfile":
        if (!session) {
          return null;
        }

        return <MyProfilePage user={session.user} />;
      case "marketingAnnouncements":
        if (session && canManagePortalContent(session.user)) {
          return <MarketingAnnouncementsPage />;
        }

        return null;
      case "marketingNews":
        if (session && canManagePortalContent(session.user)) {
          return <MarketingNewsPage />;
        }

        return null;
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

  const showCategoryFilters = activePage === "shop" || (!session && activePage === "home");
  const showShopTopbar = activePage === "shop" || activePage === "courseDetail";
  const Layout = getPortalLayout(session?.user ?? null);

  return (
    <Layout
      activeSidebarKey={activeSidebarKey}
      cartCount={cart.count}
      categoryItems={categoryItems}
      courseCount={displayedCourseCount}
      onCategorySelect={handleCategorySelect}
      onNavItemClick={handleNavItemClick}
      onSearchChange={handleSearchChange}
      searchValue={searchValue}
      account={session?.user ?? null}
      onLogout={handleLogout}
      showCategoryFilters={showCategoryFilters}
      showShopTopbar={showShopTopbar}
    >
      {renderPage()}
      {toastMessages}
    </Layout>
  );
}
