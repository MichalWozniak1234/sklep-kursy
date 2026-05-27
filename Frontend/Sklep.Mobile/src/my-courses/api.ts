import { apiRequest } from '@/api';
import type { MyCourseListItem } from '@/my-courses/types';

export function getMyCourses(token: string) {
  return apiRequest<MyCourseListItem[]>('/enrollments/me', {
    token,
  });
}
