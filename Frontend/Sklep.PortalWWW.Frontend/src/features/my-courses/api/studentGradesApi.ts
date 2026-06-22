import { apiClient } from "@/api/axios";
import type { MyEnrollmentGrades, MyEnrollmentGradeStats } from "../types/studentGrade";

export const studentGradesApi = {
  async getGrades(courseId: number, deliveryId: number): Promise<MyEnrollmentGrades> {
    const response = await apiClient.get<MyEnrollmentGrades>(
      `/enrollments/me/courses/${courseId}/grades`,
      { params: { deliveryId } },
    );
    return response.data;
  },

  async getGradeStats(courseId: number, deliveryId: number): Promise<MyEnrollmentGradeStats> {
    const response = await apiClient.get<MyEnrollmentGradeStats>(
      `/enrollments/me/courses/${courseId}/grade-stats`,
      { params: { deliveryId } },
    );
    return response.data;
  },
};
