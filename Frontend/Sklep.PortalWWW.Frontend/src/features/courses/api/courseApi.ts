import { apiClient } from "@/api/axios";
import type { CourseDetail, CourseListItem, PublicCourseScheduleItem } from "../types/course";

export interface CourseFilters {
  categoryId?: number;
  promoted?: boolean;
  search?: string;
}

export const courseApi = {
  async getCourseList(filters?: CourseFilters): Promise<CourseListItem[]> {
    const response = await apiClient.get<CourseListItem[]>("/courses/public", {
      params: filters,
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
