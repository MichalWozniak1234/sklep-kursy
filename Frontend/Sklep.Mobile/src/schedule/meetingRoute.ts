import type { Href } from 'expo-router';

import { canViewEnrolledCourses, canViewLecturerCourses } from '@/auth/profileState';
import type { CurrentUser } from '@/auth/types';
import type { PortalScheduleMeetingItem } from '@/schedule/portalScheduleApi';

export function getScheduleMeetingRoute(
  item: PortalScheduleMeetingItem,
  user: CurrentUser,
): Href | null {
  const kinds = item.sourceKinds ?? [];

  if (kinds.includes('Employee') && canViewLecturerCourses(user)) {
    return `/lecturer/${item.courseId}/meeting/${item.id}`;
  }

  if (kinds.includes('Student') || canViewEnrolledCourses(user)) {
    return `/my-course/${item.courseId}/meeting/${item.id}`;
  }

  if (canViewLecturerCourses(user)) {
    return `/lecturer/${item.courseId}/meeting/${item.id}`;
  }

  return null;
}
