import { useEffect, useState } from "react";
import type { CurrentUser } from "@/features/auth/types/auth";
import { hasIntranetAccess } from "@/features/auth/utils/backofficeAccess";
import { portalContentApi } from "@/features/portal-content/api/portalContentApi";
import { lecturerCoursesApi } from "@/features/lecturer-courses/api/lecturerCoursesApi";
import { myCoursesApi } from "@/features/my-courses/api/myCoursesApi";
import { studentFinalGradesApi } from "@/features/my-courses/api/studentFinalGradesApi";
import { studentTasksApi } from "@/features/my-courses/api/studentTasksApi";
import { studentTestsApi } from "@/features/my-courses/api/studentTestsApi";
import {
  formatTaskDueDateIso,
  formatTaskDateShort,
  formatTaskPointsLabel,
  getTaskSubmissionStatusLabel,
  getTaskSubmissionStatusClass,
} from "@/features/my-courses/types/studentTask";
import { notificationsApi } from "@/features/notifications/api/notificationsApi";
import type { PortalNotification } from "@/features/notifications/types/notification";
import { studentStudyPlanApi } from "@/features/study-plans/api/studentStudyPlanApi";
import type {
  DashboardData,
  DashboardMetricValue,
  DashboardNotificationItem,
  DashboardShortcutItem,
  DashboardTaskListItem,
  DashboardWidgetId,
} from "../types/dashboard";
import { getDashboardRoleKey, hasRole } from "../utils/dashboardRole";

const INTRANET_URL = import.meta.env.VITE_INTRANET_URL ?? "http://localhost:8081";

function buildShortcuts(user: CurrentUser): DashboardShortcutItem[] {
  if (hasRole(user, "Student")) {
    return [
      {
        href: "#my-courses",
        icon: "bi-collection-play",
        label: "Moje kursy",
        text: "Przejdź do kursów przypisanych do Twojego konta studenta.",
      },
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Przeglądaj katalog i dokup kolejne kursy.",
      },
      {
        href: "#student-profile",
        icon: "bi-mortarboard",
        label: "Profil studenta",
        text: "Sprawdź konto studenckie i dane dostępu.",
      },
    ];
  }

  if (hasRole(user, "Employee")) {
    const items: DashboardShortcutItem[] = [
      {
        href: "#my-courses",
        icon: "bi-collection-play",
        label: "Moje kursy",
        text: "Przejdź do kursów, które prowadzisz.",
      },
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Podejrzyj publiczny katalog kursów widoczny dla klientów.",
      },
    ];

    if (hasIntranetAccess(user)) {
      items.push({
        href: INTRANET_URL,
        icon: "bi-window-sidebar",
        label: "Panel pracownika",
        text: "Otwórz intranet do obsługi administracji, sprzedaży i harmonogramu.",
      });
    }

    return items;
  }

  if (hasRole(user, "Admin")) {
    const items: DashboardShortcutItem[] = [
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Podejrzyj publiczny katalog kursów widoczny dla klientów.",
      },
    ];

    if (hasIntranetAccess(user)) {
      items.push({
        href: INTRANET_URL,
        icon: "bi-window-sidebar",
        label: "Panel admina",
        text: "Otwórz intranet do obsługi administracji, sprzedaży i harmonogramu.",
      });
    }

    return items;
  }

  if (hasRole(user, "Customer")) {
    return [
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Przeglądaj katalog i kupuj kursy.",
      },
      {
        href: "#cart",
        icon: "bi-cart3",
        label: "Koszyk",
        text: "Dokończ zamówienie lub sprawdź wybrane kursy.",
      },
      {
        href: "#buyer-profile",
        icon: "bi-person-lines-fill",
        label: "Profil kupującego",
        text: "Uzupełnij albo sprawdź dane potrzebne do zamówień.",
      },
    ];
  }

  return [
    {
      href: "#shop",
      icon: "bi-bag",
      label: "Sklep",
      text: "Przeglądaj katalog dostępnych kursów.",
    },
  ];
}

function mapTaskAccent(statusClass: string): DashboardTaskListItem["accentVariant"] {
  if (statusClass.includes("passed") || statusClass.includes("submitted")) {
    return "blue";
  }

  if (statusClass.includes("failed")) {
    return "pink";
  }

  return "navy";
}

function mapNotificationBadge(type: string): DashboardNotificationItem["badgeVariant"] {
  if (type.includes("grade")) {
    return "blue";
  }

  if (type === "order" || type === "student-account") {
    return "cyan";
  }

  return "pink";
}

function formatNotificationMeta(body: string, createdAtUtc: string) {
  const date = new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(createdAtUtc));

  return body ? `${body} · ${date}` : date;
}

function mapDashboardNotification(notification: PortalNotification): DashboardNotificationItem {
  return {
    id: String(notification.id),
    title: notification.title,
    badge: getNotificationTypeLabel(notification.type),
    badgeVariant: mapNotificationBadge(notification.type),
    meta: formatNotificationMeta(notification.body, notification.createdAtUtc),
    href: normalizeNotificationHref(notification.linkUrl),
  };
}

function getNotificationTypeLabel(type: string) {
  if (type.includes("grade")) {
    return "Ocena";
  }

  if (type.includes("task")) {
    return "Zadanie";
  }

  if (type === "order") {
    return "Zakup";
  }

  if (type === "student-account") {
    return "Konto";
  }

  if (type === "test") {
    return "Test";
  }

  return "Info";
}

function normalizeNotificationHref(linkUrl: string) {
  if (!linkUrl) {
    return undefined;
  }

  if (linkUrl.startsWith("#")) {
    return linkUrl;
  }

  const hashIndex = linkUrl.indexOf("#");
  if (hashIndex >= 0) {
    return linkUrl.slice(hashIndex);
  }

  const trimmedPath = linkUrl.replace(/^\/+/, "");
  return trimmedPath ? `#${trimmedPath}` : undefined;
}

interface UseDashboardDataOptions {
  user: CurrentUser;
  cartCount: number;
  courseCount: number;
}

export function useDashboardData({ user, cartCount, courseCount }: UseDashboardDataOptions) {
  const roleKey = getDashboardRoleKey(user);
  const [data, setData] = useState<DashboardData>({
    metrics: {},
    recentTasks: [],
    notifications: [],
    shortcuts: buildShortcuts(user),
    news: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadStudentData() {
      const failures: string[] = [];
      let pending = 7;

      const finishOne = () => {
        pending -= 1;
        if (pending <= 0 && !cancelled) {
          setData((current) => ({
            ...current,
            isLoading: false,
            error:
              failures.length === 0
                ? null
                : failures.length >= 7
                  ? "Nie udało się załadować danych pulpitu."
                  : `Nie udało się załadować: ${failures.join(", ")}.`,
          }));
        }
      };

      const patchMetric = (id: DashboardWidgetId, value: DashboardMetricValue) => {
        if (cancelled) {
          return;
        }
        setData((current) => ({
          ...current,
          metrics: {
            ...current.metrics,
            [id]: { ...value, isLoading: false },
          },
        }));
      };

      setData((current) => ({
        ...current,
        metrics: {
          communications: { value: "—", caption: "wszystkie", href: "#announcements", isLoading: true },
          "tasks-pending": { value: "—", caption: "do oddania", href: "#student-tasks", isLoading: true },
          "my-courses": { value: "—", caption: "aktywne", href: "#my-courses", isLoading: true },
          "study-plans": { value: "—", caption: "przypisane", href: "#study-plans", isLoading: true },
          grades: { value: "—", caption: "semestralne", href: "#student-grades", isLoading: true },
          tests: { value: "—", caption: "dostępne", href: "#my-tests", isLoading: true },
        },
        recentTasks: [],
        notifications: [],
        news: [],
        isLoading: true,
        error: null,
      }));

      void portalContentApi
        .getDashboardContent()
        .then((content) => {
          if (cancelled) {
            return;
          }
          patchMetric("communications", {
            value: content.announcementCount,
            caption: "wszystkie",
            href: "#announcements",
          });
          setData((current) => ({
            ...current,
            news: content.news,
          }));
        })
        .catch(() => {
          failures.push("aktualności");
          patchMetric("communications", {
            value: "—",
            caption: "wszystkie",
            href: "#announcements",
          });
        })
        .finally(finishOne);

      void studentTasksApi
        .getGlobalTasks({
          studyPlanId: null,
          programSemesterNumber: null,
          tab: "pending",
          limit: 6,
        })
        .then((result) => {
          if (cancelled) {
            return;
          }
          const taskItems: DashboardTaskListItem[] = result.items.map((task) => {
            const pointsLabel = formatTaskPointsLabel(task.earnedPoints, task.maxPoints);
            const dueDate = task.dueDate ? formatTaskDueDateIso(task.dueDate) : null;
            const deliveryQuery = task.courseDeliveryId ? `?deliveryId=${task.courseDeliveryId}` : "";
            const metaParts = [
              pointsLabel ? `Punkty: ${pointsLabel}` : null,
              task.courseTitle ? `Przedmiot: ${task.courseTitle}` : null,
              dueDate ? `Termin: ${dueDate}` : null,
            ].filter(Boolean);

            return {
              id: task.id,
              dateLabel: formatTaskDateShort(task.dueDate ?? task.submittedAt),
              title: task.title,
              subject: task.courseTitle,
              href: `#my-courses/${task.courseId}/tasks/${task.id}${deliveryQuery}`,
              accentVariant: mapTaskAccent(
                getTaskSubmissionStatusClass(task.submissionStatus, task.isPassed),
              ),
              badge: getTaskSubmissionStatusLabel(task.submissionStatus, task.isPassed).toUpperCase(),
              meta: metaParts.join("  "),
            };
          });

          patchMetric("tasks-pending", {
            value: result.totalCount,
            caption: "do oddania",
            href: "#student-tasks",
          });
          setData((current) => ({
            ...current,
            recentTasks: taskItems,
          }));
        })
        .catch(() => {
          failures.push("zadania");
          patchMetric("tasks-pending", {
            value: "—",
            caption: "do oddania",
            href: "#student-tasks",
          });
        })
        .finally(finishOne);

      void myCoursesApi
        .getProgramCoursesCount()
        .then((count) => {
          patchMetric("my-courses", {
            value: count,
            caption: "aktywne",
            href: "#my-courses",
          });
        })
        .catch(() => {
          failures.push("liczbę kursów");
          patchMetric("my-courses", {
            value: "—",
            caption: "aktywne",
            href: "#my-courses",
          });
        })
        .finally(finishOne);

      void studentStudyPlanApi
        .getStudyPlansCount()
        .then((count) => {
          patchMetric("study-plans", {
            value: count,
            caption: "przypisane",
            href: "#study-plans",
          });
        })
        .catch(() => {
          failures.push("plany studiów");
          patchMetric("study-plans", {
            value: "—",
            caption: "przypisane",
            href: "#study-plans",
          });
        })
        .finally(finishOne);

      void studentFinalGradesApi
        .getIssuedFinalGradesCount()
        .then((count) => {
          patchMetric("grades", {
            value: count,
            caption: "wystawione",
            href: "#student-grades",
          });
        })
        .catch(() => {
          failures.push("oceny");
          patchMetric("grades", {
            value: "—",
            caption: "semestralne",
            href: "#student-grades",
          });
        })
        .finally(finishOne);

      void studentTestsApi
        .getAvailableTestsCount()
        .then((count) => {
          patchMetric("tests", {
            value: count,
            caption: "dostępne",
            href: "#my-tests",
          });
        })
        .catch(() => {
          failures.push("testy");
          patchMetric("tests", {
            value: "—",
            caption: "dostępne",
            href: "#my-tests",
          });
        })
        .finally(finishOne);

      void notificationsApi
        .getMyNotifications({ take: 10 })
        .then((result) => {
          if (cancelled) {
            return;
          }
          setData((current) => ({
            ...current,
            notifications: result.items.map(mapDashboardNotification),
          }));
        })
        .catch(() => {
          failures.push("powiadomienia");
        })
        .finally(finishOne);
    }

    async function loadEmployeeData() {
      const failures: string[] = [];
      let pending = 4;

      const finishOne = () => {
        pending -= 1;
        if (pending <= 0 && !cancelled) {
          setData((current) => ({
            ...current,
            isLoading: false,
            error:
              failures.length === 0
                ? null
                : failures.length >= 4
                  ? "Nie udało się załadować danych pulpitu."
                  : `Nie udało się załadować: ${failures.join(", ")}.`,
          }));
        }
      };

      const patchMetric = (id: DashboardWidgetId, value: DashboardMetricValue) => {
        if (cancelled) {
          return;
        }
        setData((current) => ({
          ...current,
          metrics: {
            ...current.metrics,
            [id]: { ...value, isLoading: false },
          },
        }));
      };

      setData((current) => ({
        ...current,
        metrics: {
          communications: { value: "—", caption: "wszystkie", href: "#announcements", isLoading: true },
          "my-courses": { value: "—", caption: "aktywne", href: "#my-courses", isLoading: true },
          tests: { value: "—", caption: "dostępne", href: "#tests", isLoading: true },
          ...(hasIntranetAccess(user)
            ? {
                intranet: {
                  value: 1,
                  caption: "panel",
                  href: INTRANET_URL,
                },
              }
            : {}),
        },
        recentTasks: [],
        notifications: [],
        news: [],
        isLoading: true,
        error: null,
      }));

      void portalContentApi
        .getDashboardContent()
        .then((content) => {
          if (cancelled) {
            return;
          }
          patchMetric("communications", {
            value: content.announcementCount,
            caption: "wszystkie",
            href: "#announcements",
          });
          setData((current) => ({
            ...current,
            news: content.news,
          }));
        })
        .catch(() => {
          failures.push("aktualności");
          patchMetric("communications", {
            value: "—",
            caption: "wszystkie",
            href: "#announcements",
          });
        })
        .finally(finishOne);

      void lecturerCoursesApi
        .getActiveCoursesCount()
        .then((count) => {
          patchMetric("my-courses", {
            value: count,
            caption: "aktywne",
            href: "#my-courses",
          });
        })
        .catch(() => {
          failures.push("liczbę kursów");
          patchMetric("my-courses", {
            value: "—",
            caption: "aktywne",
            href: "#my-courses",
          });
        })
        .finally(finishOne);

      void lecturerCoursesApi
        .getAvailableTestsCount()
        .then((count) => {
          patchMetric("tests", {
            value: count,
            caption: "dostępne",
            href: "#tests",
          });
        })
        .catch(() => {
          failures.push("testy");
          patchMetric("tests", {
            value: "—",
            caption: "dostępne",
            href: "#tests",
          });
        })
        .finally(finishOne);

      void notificationsApi
        .getMyNotifications({ take: 10 })
        .then((result) => {
          if (cancelled) {
            return;
          }
          setData((current) => ({
            ...current,
            notifications: result.items.map(mapDashboardNotification),
          }));
        })
        .catch(() => {
          failures.push("powiadomienia");
        })
        .finally(finishOne);
    }

    async function loadCustomerData() {
      const notifications = await notificationsApi.getMyNotifications({ take: 10 });
      setData({
        metrics: {
          shop: {
            value: courseCount,
            caption: "kursów",
            href: "#shop",
          },
          cart: {
            value: cartCount,
            caption: "pozycji",
            href: "#cart",
          },
        },
        recentTasks: [],
        notifications: notifications.items.map(mapDashboardNotification),
        shortcuts: buildShortcuts(user),
        news: [],
        isLoading: false,
        error: null,
      });
    }

    async function loadAdminData() {
      const notifications = await notificationsApi.getMyNotifications({ take: 10 });
      setData({
        metrics: {
          shop: {
            value: courseCount,
            caption: "kursów",
            href: "#shop",
          },
          ...(hasIntranetAccess(user)
            ? {
                intranet: {
                  value: 1,
                  caption: "panel",
                  href: INTRANET_URL,
                },
              }
            : {}),
        },
        recentTasks: [],
        notifications: notifications.items.map(mapDashboardNotification),
        shortcuts: buildShortcuts(user),
        news: [],
        isLoading: false,
        error: null,
      });
    }

    setData((current) => ({
      ...current,
      shortcuts: buildShortcuts(user),
      isLoading: true,
      error: null,
    }));

    if (roleKey === "Student") {
      void loadStudentData();
    } else if (roleKey === "Employee") {
      void loadEmployeeData();
    } else if (roleKey === "Customer") {
      void loadCustomerData();
    } else if (roleKey === "Admin") {
      void loadAdminData();
    } else {
      void loadCustomerData();
    }

    return () => {
      cancelled = true;
    };
  }, [cartCount, courseCount, roleKey, user]);

  return data;
}
