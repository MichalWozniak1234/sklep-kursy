import { apiRequest } from '@/api';
import type {
  CourseCategory,
  CourseDetail,
  CourseFilters,
  CourseListItem,
  PublicCourseScheduleItem,
} from '@/courses/types';

function buildCourseQuery(filters: CourseFilters = {}) {
  const query = new URLSearchParams();

  if (filters.categoryId) {
    query.set('categoryId', String(filters.categoryId));
  }

  if (filters.promoted) {
    query.set('promoted', 'true');
  }

  const search = filters.search?.trim();
  if (search) {
    query.set('search', search);
  }

  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

export function getPublicCourses(filters?: CourseFilters) {
  return apiRequest<CourseListItem[]>(`/courses/public${buildCourseQuery(filters)}`);
}

export function getPublicCourseById(id: number) {
  return apiRequest<CourseDetail>(`/courses/public/${id}`);
}

export function getPublicCourseSchedule(id: number) {
  return apiRequest<PublicCourseScheduleItem[]>(`/courses/public/${id}/schedule`);
}

export function getCategories() {
  return apiRequest<CourseCategory[]>('/categories');
}
