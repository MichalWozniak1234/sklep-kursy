import { getPublicCourses } from '@/courses/api';
import { getLecturerCourses } from '@/lecturer/api';
import { getGlobalTasks, getMyCourses } from '@/my-courses/api';
import { getPublishedNews } from '@/news/api';
import { getMyNotifications, getUnreadNotificationsCount } from '@/notifications/api';
import { getMyScheduleWeek } from '@/schedule/portalScheduleApi';
import { pickHomeTasks } from '@/home/taskPresentation';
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
  const promoted = await getPublicCourses({ promoted: true });
  if (promoted.length > 0) {
    return promoted.slice(0, 3);
  }
  return (await getPublicCourses()).slice(0, 3);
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

  const publicCalls: Promise<void>[] = [
    getPublishedNews()
      .then((news) => {
        data.news = news.slice(0, NEWS_LIMIT);
      })
      .catch(() => {
        failures.push('aktualności');
      }),
  ];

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
  const authed: Promise<void>[] = [];

  if (params.isStudent) {
    authed.push(
      getMyCourses(token)
        .then((courses) => {
          data.myCoursesCount = courses.length;
        })
        .catch(() => {
          failures.push('liczbę Twoich kursów');
        }),
      getGlobalTasks(token, { tab: 'pending' })
        .then((tasks) => {
          const picked = pickHomeTasks(tasks, TASKS_LIMIT);
          data.pendingTasksCount = picked.openCount;
          data.pendingTasks = picked.tasks;
        })
        .catch(() => {
          failures.push('zadania');
        }),
    );
  }

  if (params.isStudent || params.isLecturer) {
    authed.push(
      getMyNotifications(token, NOTIFICATIONS_LIMIT)
        .then((items) => {
          data.notifications = items;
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
      getMyScheduleWeek(token)
        .then((week) => {
          const split = splitMeetings(week.items);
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
