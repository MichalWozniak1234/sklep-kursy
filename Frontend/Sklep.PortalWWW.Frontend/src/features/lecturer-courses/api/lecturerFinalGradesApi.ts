import { apiClient } from "@/api/axios";
import type { LecturerCourseFinalGradeSheet } from "../types/lecturerFinalGrade";

export const lecturerFinalGradesApi = {
  async getFinalGradeSheet(courseId: number): Promise<LecturerCourseFinalGradeSheet> {
    const response = await apiClient.get<LecturerCourseFinalGradeSheet>(
      `/lecturer-courses/me/${courseId}/final-grades`,
    );
    return response.data;
  },

  async saveFinalGrades(
    courseId: number,
    rows: Array<{ courseGroupMemberId: number; finalGradeValue: number | null }>,
  ): Promise<LecturerCourseFinalGradeSheet> {
    const response = await apiClient.put<LecturerCourseFinalGradeSheet>(
      `/lecturer-courses/me/${courseId}/final-grades`,
      { rows },
    );
    return response.data;
  },
};
