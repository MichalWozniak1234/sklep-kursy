import { apiClient } from "@/api/axios";
import type { PagedResult } from "@/types/paging";
import { COURSE_LIST_PAGE_SIZE } from "../constants/coursePagination";
import type { CourseDetail, CourseListItem, PublicCourseScheduleItem } from "../types/course";

export interface CourseFilters {
  categoryId?: number;
  promoted?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const courseApi = {
  async getCourseList(filters?: CourseFilters): Promise<PagedResult<CourseListItem>> {
    const response = await apiClient.get<PagedResult<CourseListItem>>("/courses/public", {
      params: {
        categoryId: filters?.categoryId,
        promoted: filters?.promoted,
        search: filters?.search,
        page: filters?.page ?? 1,
        pageSize: filters?.pageSize ?? COURSE_LIST_PAGE_SIZE,
      },
    });
    return response.data;
  },

  async getCourseById(id: number): Promise<CourseDetail> {
    const response = await apiClient.get<CourseDetail>(`/courses/public/${id}`);
    return response.data;
  },

  async getCourseSchedule(id: number): Promise<PublicCourseScheduleItem[]> {
    const response = await apiClient.get<PublicCourseScheduleItem[]>(`/courses/public/${id}/schedule`);
    return response.data;
  },
};
