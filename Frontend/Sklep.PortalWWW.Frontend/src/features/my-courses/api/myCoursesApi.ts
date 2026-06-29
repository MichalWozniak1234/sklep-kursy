import { apiClient } from "@/api/axios";
import type { MyAcademicSemester } from "../types/myCourseFilters";
import type { MyCourseDetail, MyCourseListItem } from "../types/myCourse";

export const myCoursesApi = {
  async getMyCourses(filters?: {
    academicSemesterId?: number | null;
    studyPlanId?: number | null;
  }): Promise<MyCourseListItem[]> {
    const params: Record<string, number> = {};
    if (filters?.academicSemesterId) {
      params.academicSemesterId = filters.academicSemesterId;
    }
    if (filters?.studyPlanId) {
      params.studyPlanId = filters.studyPlanId;
    }

    const response = await apiClient.get<MyCourseListItem[]>("/enrollments/me", {
      params,
    });
    return response.data;
  },

  async getMyAcademicSemesters(): Promise<MyAcademicSemester[]> {
    const response = await apiClient.get<MyAcademicSemester[]>("/enrollments/me/academic-semesters");
    return response.data;
  },

  async getMyCourseDetail(courseId: number): Promise<MyCourseDetail> {
    const response = await apiClient.get<MyCourseDetail>(`/enrollments/me/courses/${courseId}`);
    return response.data;
  },
};
