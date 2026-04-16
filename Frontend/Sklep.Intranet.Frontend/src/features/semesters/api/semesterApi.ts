import { apiClient } from "@/api/axios";
import type { Semester } from "@/features/semesters/types/semester";

export const semesterApi = {
  async getAllSemesters(): Promise<Semester[]> {
    const response = await apiClient.get<Semester[]>("/semesters");
    return response.data;
  },

  async getSemesterById(semesterId: number): Promise<Semester> {
    const response = await apiClient.get<Semester>(`/semesters/${semesterId}`);
    return response.data;
  },
};
