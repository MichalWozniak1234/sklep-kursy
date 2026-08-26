import { useEffect, useState } from "react";
import type { CurrentUser } from "@/features/auth/types/auth";
import { hasIntranetAccess } from "@/features/auth/utils/backofficeAccess";
import { portalContentApi } from "@/features/portal-content/api/portalContentApi";
import { lecturerCoursesApi } from "@/features/lecturer-courses/api/lecturerCoursesApi";
import { studentTasksApi } from "@/features/my-courses/api/studentTasksApi";
import { myCoursesApi } from "@/features/my-courses/api/myCoursesApi";
import { notificationsApi } from "@/features/notifications/api/notificationsApi";
import type { PortalNotification } from "@/features/notifications/types/notification";
import {
  formatTaskDueDateIso,
  formatTaskDateShort,
  formatTaskPointsLabel,
  getTaskSubmissionStatusLabel,
  getTaskSubmissionStatusClass,
} from "@/features/my-courses/types/studentTask";
import { studentStudyPlanApi } from "@/features/study-plans/api/studentStudyPlanApi";
import { studentTestsApi } from "@/features/my-courses/api/studentTestsApi";
import type {
  DashboardData,
  DashboardNotificationItem,
  DashboardShortcutItem,
  DashboardTaskListItem,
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
      try {
        const [pendingTasks, coursesContext, studyPlans, dashboardContent, notifications, tests] =
          await Promise.all([
          studentTasksApi.getGlobalTasks({
            studyPlanId: null,
            programSemesterNumber: null,
            tab: "pending",
          }),
          myCoursesApi.getMyCoursesContext(),
          studentStudyPlanApi.getMyStudyPlans(),
          portalContentApi.getDashboardContent(),
          notificationsApi.getMyNotifications(10),
          studentTestsApi.getMyTests(),
        ]);

        const primaryPlanId =
          coursesContext.studyPlans.find((plan) => plan.isPrimary)?.id ??
          coursesContext.studyPlans[0]?.id ??
          null;
        const semesterNumber =
          coursesContext.defaultProgramSemesterNumber ??
          coursesContext.programSemesters[0]?.semesterNumber ??
          null;

        let courseCountValue = 0;
        if (primaryPlanId && semesterNumber) {
          const courses = await myCoursesApi.getProgramCourses({
            studyPlanId: primaryPlanId,
            programSemesterNumber: semesterNumber,
          });
          courseCountValue = courses.length;
        }

        const taskItems: DashboardTaskListItem[] = pendingTasks.slice(0, 6).map((task) => {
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

        if (!cancelled) {
          setData({
            metrics: {
              communications: {
                value: dashboardContent.announcementCount,
                caption: "wszystkie",
                href: "#announcements",
              },
              "tasks-pending": {
                value: pendingTasks.length,
                caption: "do oddania",
                href: "#student-tasks",
              },
              "my-courses": {
                value: courseCountValue,
                caption: "aktywne",
                href: "#my-courses",
              },
              "study-plans": {
                value: studyPlans.length,
                caption: "przypisane",
                href: "#study-plans",
              },
              grades: {
                value: "—",
                caption: "semestralne",
                href: "#student-grades",
              },
              tests: {
                value: tests.length,
                caption: "dostępne",
                href: "#my-tests",
              },
            },
            recentTasks: taskItems,
            notifications: notifications.map(mapDashboardNotification),
            shortcuts: buildShortcuts(user),
            news: dashboardContent.news,
            isLoading: false,
            error: null,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setData((current) => ({
            ...current,
            isLoading: false,
            error: error instanceof Error ? error.message : "Nie udało się załadować danych pulpitu.",
          }));
        }
      }
    }

    async function loadEmployeeData() {
      try {
        const [coursesContext, courses, dashboardContent, notifications] = await Promise.all([
          lecturerCoursesApi.getCoursesContext(),
          lecturerCoursesApi.getMyCourses(),
          portalContentApi.getDashboardContent(),
          notificationsApi.getMyNotifications(10),
        ]);

        const semesterId =
          coursesContext.defaultSemesterId ?? coursesContext.academicSemesters[0]?.id ?? null;
        const filteredCourses =
          semesterId != null
            ? courses.filter((course) => course.semesterId === semesterId)
            : courses;

        if (!cancelled) {
          setData({
            metrics: {
              communications: {
                value: dashboardContent.announcementCount,
                caption: "wszystkie",
                href: "#announcements",
              },
              "my-courses": {
                value: filteredCourses.length,
                caption: "aktywne",
                href: "#my-courses",
              },
              tests: {
                value: "—",
                caption: "dostępne",
                href: "#tests",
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
            notifications: notifications.map(mapDashboardNotification),
            shortcuts: buildShortcuts(user),
            news: dashboardContent.news,
            isLoading: false,
            error: null,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setData((current) => ({
            ...current,
            isLoading: false,
            error: error instanceof Error ? error.message : "Nie udało się załadować danych pulpitu.",
          }));
        }
      }
    }

    async function loadCustomerData() {
      const notifications = await notificationsApi.getMyNotifications(10);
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
        notifications: notifications.map(mapDashboardNotification),
        shortcuts: buildShortcuts(user),
        news: [],
        isLoading: false,
        error: null,
      });
    }

    async function loadAdminData() {
      const notifications = await notificationsApi.getMyNotifications(10);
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
        notifications: notifications.map(mapDashboardNotification),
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
