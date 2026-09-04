import { apiClient } from "@/api/axios";
import type { LecturerCourseDetail, LecturerCourseListItem } from "../types/lecturerCourse";
import type { LecturerCoursesContext } from "../types/lecturerCourseFilters";

export const lecturerCoursesApi = {
  async getCoursesContext(): Promise<LecturerCoursesContext> {
    const response = await apiClient.get<LecturerCoursesContext>(
      "/lecturer-courses/me/courses-context",
    );
    return response.data;
  },

  async getMyCourses(semesterId?: number | null): Promise<LecturerCourseListItem[]> {
    const response = await apiClient.get<LecturerCourseListItem[]>("/lecturer-courses/me", {
      params: {
        semesterId: semesterId ?? undefined,
      },
    });
    return response.data;
  },

  async getActiveCoursesCount(): Promise<number> {
    const response = await apiClient.get<{ activeCoursesCount: number }>(
      "/lecturer-courses/me/active-courses-count",
    );
    return response.data.activeCoursesCount;
  },

  async getAvailableTestsCount(): Promise<number> {
    const response = await apiClient.get<{ availableTestsCount: number }>(
      "/lecturer-courses/me/available-tests-count",
    );
    return response.data.availableTestsCount;
  },

  async getMyCourseDetail(courseId: number): Promise<LecturerCourseDetail> {
    const response = await apiClient.get<LecturerCourseDetail>(`/lecturer-courses/me/${courseId}`);
    return response.data;
  },
};
