import { apiClient } from "@/api/axios";
import type {
  MyEnrollmentFinalGradeListItem,
  MyEnrollmentFinalGradesPlanSummary,
} from "../types/studentFinalGrade";

export interface StudentFinalGradesFilters {
  studyPlanId: number | null;
  programSemesterNumber: number | null;
}

export const studentFinalGradesApi = {
  async getFinalGrades(filters: StudentFinalGradesFilters): Promise<MyEnrollmentFinalGradeListItem[]> {
    const response = await apiClient.get<MyEnrollmentFinalGradeListItem[]>(
      "/enrollments/me/final-grades",
      {
        params: {
          studyPlanId: filters.studyPlanId ?? undefined,
          programSemesterNumber: filters.programSemesterNumber ?? undefined,
        },
      },
    );
    return response.data;
  },

  async getPlanSummary(studyPlanId: number): Promise<MyEnrollmentFinalGradesPlanSummary> {
    const response = await apiClient.get<MyEnrollmentFinalGradesPlanSummary>(
      "/enrollments/me/final-grades/plan-summary",
      { params: { studyPlanId } },
    );
    return response.data;
  },
};
