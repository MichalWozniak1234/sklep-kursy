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

  async getMyCourseDetail(courseId: number): Promise<LecturerCourseDetail> {
    const response = await apiClient.get<LecturerCourseDetail>(`/lecturer-courses/me/${courseId}`);
    return response.data;
  },
};
