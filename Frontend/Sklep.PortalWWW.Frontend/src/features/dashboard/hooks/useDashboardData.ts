import { useEffect, useState } from "react";
import type { CurrentUser } from "@/features/auth/types/auth";
import { hasIntranetAccess } from "@/features/auth/utils/backofficeAccess";
import { portalContentApi } from "@/features/portal-content/api/portalContentApi";
import { lecturerCoursesApi } from "@/features/lecturer-courses/api/lecturerCoursesApi";
import { studentTasksApi } from "@/features/my-courses/api/studentTasksApi";
import { myCoursesApi } from "@/features/my-courses/api/myCoursesApi";
import {
  formatTaskDateShort,
  getTaskSubmissionStatusClass,
} from "@/features/my-courses/types/studentTask";
import { studentStudyPlanApi } from "@/features/study-plans/api/studentStudyPlanApi";
import type {
  DashboardData,
  DashboardNotificationItem,
  DashboardShortcutItem,
  DashboardTaskListItem,
} from "../types/dashboard";
import { getDashboardRoleKey, hasRole } from "../utils/dashboardRole";

const INTRANET_URL = import.meta.env.VITE_INTRANET_URL ?? "http://localhost:8081";

const PLACEHOLDER_NOTIFICATIONS: DashboardNotificationItem[] = [
  {
    id: "n1",
    title: "Zadanie zaliczone",
    badge: "Zadanie zaliczone",
    badgeVariant: "blue",
    meta: "Ocena: 5 · 12.05.2026",
  },
  {
    id: "n2",
    title: "Dodano ocenę",
    badge: "Dodano ocenę",
    badgeVariant: "blue",
    meta: "Matematyka · 10.05.2026",
  },
  {
    id: "n3",
    title: "Nowy komunikat",
    badge: "Komunikat",
    badgeVariant: "pink",
    meta: "Dziekanat · 08.05.2026",
  },
];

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
    notifications: PLACEHOLDER_NOTIFICATIONS,
    shortcuts: buildShortcuts(user),
    news: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadStudentData() {
      try {
        const [pendingTasks, recentTasks, coursesContext, studyPlans, dashboardContent] =
          await Promise.all([
          studentTasksApi.getGlobalTasks({
            studyPlanId: null,
            programSemesterNumber: null,
            tab: "pending",
          }),
          studentTasksApi.getGlobalTasks({
            studyPlanId: null,
            programSemesterNumber: null,
            tab: "recent",
          }),
          myCoursesApi.getMyCoursesContext(),
          studentStudyPlanApi.getMyStudyPlans(),
          portalContentApi.getDashboardContent(),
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

        const taskItems: DashboardTaskListItem[] = recentTasks.slice(0, 5).map((task) => ({
          id: task.id,
          dateLabel: formatTaskDateShort(task.dueDate ?? task.submittedAt),
          title: task.title,
          subject: task.courseTitle,
          href: `#my-courses/${task.courseId}/tasks/${task.id}`,
          accentVariant: mapTaskAccent(
            getTaskSubmissionStatusClass(task.submissionStatus, task.isPassed),
          ),
        }));

        if (!cancelled) {
          setData({
            metrics: {
              communications: {
                value: dashboardContent.announcementCount,
                caption: "do odczytania",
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
            },
            recentTasks: taskItems,
            notifications: PLACEHOLDER_NOTIFICATIONS,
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
        const [coursesContext, courses, dashboardContent] = await Promise.all([
          lecturerCoursesApi.getCoursesContext(),
          lecturerCoursesApi.getMyCourses(),
          portalContentApi.getDashboardContent(),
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
                caption: "do odczytania",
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
            notifications: PLACEHOLDER_NOTIFICATIONS,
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

    function loadCustomerData() {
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
        notifications: [],
        shortcuts: buildShortcuts(user),
        news: [],
        isLoading: false,
        error: null,
      });
    }

    function loadAdminData() {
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
        notifications: [],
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
      loadCustomerData();
    } else if (roleKey === "Admin") {
      loadAdminData();
    } else {
      loadCustomerData();
    }

    return () => {
      cancelled = true;
    };
  }, [cartCount, courseCount, roleKey, user]);

  return data;
}
