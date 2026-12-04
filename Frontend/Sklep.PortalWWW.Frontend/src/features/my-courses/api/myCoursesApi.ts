import { apiClient } from "@/api/axios";
import type { MyCoursesContext } from "../types/myCourseFilters";
import type { MyCourseDetail, MyCourseListItem } from "../types/myCourse";

export const myCoursesApi = {
  async getMyCoursesContext(studyPlanId?: number | null): Promise<MyCoursesContext> {
    const params: Record<string, number> = {};
    if (studyPlanId) {
      params.studyPlanId = studyPlanId;
    }

    const response = await apiClient.get<MyCoursesContext>("/enrollments/me/courses-context", {
      params,
    });
    return response.data;
  },

  async getProgramCourses(filters: {
    studyPlanId: number;
    programSemesterNumber: number;
  }): Promise<MyCourseListItem[]> {
    const response = await apiClient.get<MyCourseListItem[]>("/enrollments/me", {
      params: {
        studyPlanId: filters.studyPlanId,
        programSemesterNumber: filters.programSemesterNumber,
      },
    });
    return response.data;
  },

  async getShopCourses(academicSemesterId?: number | null): Promise<MyCourseListItem[]> {
    const params: Record<string, number | string> = { source: "shop" };
    if (academicSemesterId) {
      params.academicSemesterId = academicSemesterId;
    }

    const response = await apiClient.get<MyCourseListItem[]>("/enrollments/me", { params });
    return response.data;
  },

  async getMyCourseDetail(courseId: number): Promise<MyCourseDetail> {
    const response = await apiClient.get<MyCourseDetail>(`/enrollments/me/courses/${courseId}`);
    return response.data;
  },

  async getProgramCoursesCount(): Promise<number> {
    const response = await apiClient.get<{ programCoursesCount: number }>(
      "/enrollments/me/program-courses-count",
    );
    return response.data.programCoursesCount;
  },
};
