import { apiClient } from "@/api/axios";
import type { MyEnrollmentFinalGradeListItem } from "../types/studentFinalGrade";

export const studentFinalGradesApi = {
  async getFinalGrades(): Promise<MyEnrollmentFinalGradeListItem[]> {
    const response = await apiClient.get<MyEnrollmentFinalGradeListItem[]>(
      "/enrollments/me/final-grades",
    );
    return response.data;
  },
};
