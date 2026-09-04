import { getPublicCourses } from '@/courses/api';
import { getLecturerCourses } from '@/lecturer/api';
import { getGlobalTasks, getProgramCoursesCount } from '@/my-courses/api';
import { dashboardNewsToArticles, getDashboardContent } from '@/news/api';
import { getMyNotifications, getUnreadNotificationsCount } from '@/notifications/api';
import { loadMyScheduleScope } from '@/schedule/portalScheduleApi';
import { emptyHomeDashboard, type HomeDashboardData } from '@/home/types';

const MEETINGS_LIMIT = 3;
const TASKS_LIMIT = 3;
const NOTIFICATIONS_LIMIT = 3;
const NEWS_LIMIT = 3;

type LoadHomeParams = {
  token?: string;
  isStudent: boolean;
  isLecturer: boolean;
  canViewSchedule: boolean;
  wantsPromoted: boolean;
};

function isSameLocalDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function splitMeetings(items: HomeDashboardData['upcomingMeetings']) {
  const now = new Date();
  const ahead = items
    .map((item) => ({ item, start: new Date(item.startAt) }))
    .filter((entry) => !Number.isNaN(entry.start.getTime()) && entry.start.getTime() >= now.getTime())
    .sort((left, right) => left.start.getTime() - right.start.getTime());

  const today = ahead.filter((entry) => isSameLocalDay(entry.start, now));

  return {
    todayMeetings: today.slice(0, MEETINGS_LIMIT).map((entry) => entry.item),
    upcomingMeetings: ahead.slice(0, MEETINGS_LIMIT).map((entry) => entry.item),
    todayMeetingsCount: today.length,
    weekMeetingsCount: ahead.length,
  };
}

async function loadPromotedCourses() {
  const promoted = await getPublicCourses({ promoted: true, page: 1, pageSize: 3 });
  if (promoted.items.length > 0) {
    return promoted.items;
  }
  const fallback = await getPublicCourses({ page: 1, pageSize: 3 });
  return fallback.items;
}

/** Turns the list of failed parts into one sentence, or null when everything loaded. */
export function formatDashboardFailures(failures: string[]) {
  if (failures.length === 0) {
    return null;
  }

  return `Nie udało się pobrać: ${failures.join(', ')}. Pociągnij w dół, aby spróbować ponownie.`;
}

export async function loadHomeDashboard(params: LoadHomeParams): Promise<HomeDashboardData> {
  const data: HomeDashboardData = { ...emptyHomeDashboard, failures: [] };
  const failures: string[] = [];

  const publicCalls: Promise<void>[] = [];

  if (params.wantsPromoted) {
    publicCalls.push(
      loadPromotedCourses()
        .then((courses) => {
          data.promotedCourses = courses;
        })
        .catch(() => {
          failures.push('promowane kursy');
        }),
    );
  }

  if (!params.token) {
    await Promise.all(publicCalls);
    data.failures = failures;
    return data;
  }

  const token = params.token;
  const authed: Promise<void>[] = [
    getDashboardContent(token)
      .then((content) => {
        data.news = dashboardNewsToArticles(content.news).slice(0, NEWS_LIMIT);
      })
      .catch(() => {
        failures.push('aktualności');
      }),
  ];

  if (params.isStudent) {
    authed.push(
      getProgramCoursesCount(token)
        .then((count) => {
          data.myCoursesCount = count;
        })
        .catch(() => {
          failures.push('liczbę Twoich kursów');
        }),
      getGlobalTasks(token, { tab: 'pending', limit: TASKS_LIMIT })
        .then((result) => {
          data.pendingTasksCount = result.totalCount;
          data.pendingTasks = result.items;
        })
        .catch(() => {
          failures.push('zadania');
        }),
    );
  }

  if (params.isStudent || params.isLecturer) {
    authed.push(
      getMyNotifications(token, NOTIFICATIONS_LIMIT)
        .then((result) => {
          data.notifications = result.items;
        })
        .catch(() => {
          failures.push('powiadomienia');
        }),
      getUnreadNotificationsCount(token)
        .then((result) => {
          data.unreadCount = result.count;
        })
        .catch(() => {
          failures.push('licznik powiadomień');
        }),
    );
  }

  if (params.canViewSchedule) {
    authed.push(
      loadMyScheduleScope(token)
        .then((schedule) => {
          const split = splitMeetings(schedule.items);
          data.todayMeetings = split.todayMeetings;
          data.upcomingMeetings = split.upcomingMeetings;
          data.todayMeetingsCount = split.todayMeetingsCount;
          data.weekMeetingsCount = split.weekMeetingsCount;
        })
        .catch(() => {
          failures.push('plan zajęć');
        }),
    );
  }

  if (params.isLecturer) {
    authed.push(
      getLecturerCourses(token)
        .then((courses) => {
          data.lecturerCoursesCount = courses.length;
        })
        .catch(() => {
          failures.push('kursy wykładowcy');
        }),
    );
  }

  await Promise.all([...publicCalls, ...authed]);
  data.failures = failures;
  return data;
}
