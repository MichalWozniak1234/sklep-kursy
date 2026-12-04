import { apiClient } from "@/api/axios";
import type {
  MyStudyPlanDetail,
  MyStudyPlanListItem,
  MyStudyPlanSemesterDetail,
} from "../types/studentStudyPlan";

export const studentStudyPlanApi = {
  async getMyStudyPlans(): Promise<MyStudyPlanListItem[]> {
    const response = await apiClient.get<MyStudyPlanListItem[]>("/enrollments/me/study-plans");
    return response.data;
  },

  async getStudyPlansCount(): Promise<number> {
    const response = await apiClient.get<{ studyPlansCount: number }>(
      "/enrollments/me/study-plans-count",
    );
    return response.data.studyPlansCount;
  },

  async getMyStudyPlanDetail(planId: number): Promise<MyStudyPlanDetail> {
    const response = await apiClient.get<MyStudyPlanDetail>(
      `/enrollments/me/study-plans/${planId}`,
    );
    return response.data;
  },

  async getMyStudyPlanSemester(
    planId: number,
    semesterNumber: number,
  ): Promise<MyStudyPlanSemesterDetail> {
    const response = await apiClient.get<MyStudyPlanSemesterDetail>(
      `/enrollments/me/study-plans/${planId}/semesters/${semesterNumber}`,
    );
    return response.data;
  },
};
