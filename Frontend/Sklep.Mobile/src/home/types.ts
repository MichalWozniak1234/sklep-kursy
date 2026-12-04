import type { CourseListItem } from '@/courses/types';
import type { StudentCourseTaskListItem } from '@/my-courses/types';
import type { PortalPublishedNewsArticle } from '@/news/api';
import type { PortalNotification } from '@/notifications/api';
import type { PortalScheduleMeetingItem } from '@/schedule/portalScheduleApi';

export type HomeDashboardData = {
  promotedCourses: CourseListItem[];
  news: PortalPublishedNewsArticle[];
  myCoursesCount: number;
  pendingTasksCount: number;
  pendingTasks: StudentCourseTaskListItem[];
  unreadCount: number;
  notifications: PortalNotification[];
  /** Remaining classes for the current day, trimmed for the dashboard. */
  todayMeetings: PortalScheduleMeetingItem[];
  upcomingMeetings: PortalScheduleMeetingItem[];
  /** Counts are untrimmed, so headers and tiles never show a number smaller than reality. */
  todayMeetingsCount: number;
  weekMeetingsCount: number;
  lecturerCoursesCount: number;
  /** Names of the parts that failed to load, in user-facing wording. */
  failures: string[];
};

export const emptyHomeDashboard: HomeDashboardData = {
  promotedCourses: [],
  news: [],
  myCoursesCount: 0,
  pendingTasksCount: 0,
  pendingTasks: [],
  unreadCount: 0,
  notifications: [],
  todayMeetings: [],
  upcomingMeetings: [],
  todayMeetingsCount: 0,
  weekMeetingsCount: 0,
  lecturerCoursesCount: 0,
  failures: [],
};
