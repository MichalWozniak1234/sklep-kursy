import type { Href } from 'expo-router';

import { canViewEnrolledCourses } from '@/auth/profileState';
import type { CurrentUser } from '@/auth/types';
import type { PortalNotification } from '@/notifications/api';

function hashFromLink(linkUrl: string | null | undefined) {
  if (!linkUrl) {
    return '';
  }
  const hashIndex = linkUrl.indexOf('#');
  const raw = hashIndex >= 0 ? linkUrl.slice(hashIndex + 1) : linkUrl.replace(/^\/+/, '');
  return (raw.split('?')[0] ?? '').replace(/^\/+/, '');
}

function myCoursesRoute(user?: CurrentUser | null): Href {
  return user && canViewEnrolledCourses(user) ? '/my-courses' : '/';
}

export function getNotificationRoute(item: PortalNotification, user?: CurrentUser | null): Href | null {
  const hash = hashFromLink(item.linkUrl);

  const taskMatch = hash.match(/^my-courses\/(\d+)\/tasks\/(\d+)(?:\/submissions)?$/);
  if (taskMatch) {
    if (hash.endsWith('/submissions')) {
      return `/lecturer/${taskMatch[1]}/task/${taskMatch[2]}/submissions`;
    }
    return `/my-course/${taskMatch[1]}/task/${taskMatch[2]}`;
  }

  const testMatch = hash.match(/^my-courses\/(\d+)\/tests\/(\d+)$/);
  if (testMatch) {
    return `/my-course/${testMatch[1]}/test/${testMatch[2]}`;
  }

  const gradesMatch = hash.match(/^my-courses\/(\d+)\/grades$/);
  if (gradesMatch) {
    return `/my-course/${gradesMatch[1]}/grades`;
  }

  const courseMatch = hash.match(/^my-courses\/(\d+)$/);
  if (courseMatch) {
    return `/my-course/${courseMatch[1]}`;
  }

  if (hash === 'student-grades') {
    return '/grades';
  }
  if (hash === 'my-courses' || item.type === 'order' || item.type === 'student-account') {
    return myCoursesRoute(user);
  }
  if (hash === 'announcements' || hash.startsWith('announcements/')) {
    const id = hash.split('/')[1];
    return id ? `/announcements/${id}` : '/announcements';
  }
  if (hash === 'schedule') {
    return '/schedule';
  }
  if (hash === 'my-profile' || hash === 'buyer-profile' || hash === 'student-profile') {
    return '/profile';
  }

  if (item.courseTaskId && item.courseId) {
    return `/my-course/${item.courseId}/task/${item.courseTaskId}`;
  }
  if (item.courseTestId && item.courseId) {
    return `/my-course/${item.courseId}/test/${item.courseTestId}`;
  }
  if (item.courseId) {
    return `/my-course/${item.courseId}`;
  }

  return null;
}
