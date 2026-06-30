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
