import { apiClient } from "@/api/axios";
import type {
  CreateSemesterRequest,
  Semester,
  UpdateSemesterRequest,
} from "@/features/semesters/types/semester";

export const semesterApi = {
  async getAllSemesters(): Promise<Semester[]> {
    const response = await apiClient.get<Semester[]>("/semesters");
    return response.data;
  },

  async getSemesterById(semesterId: number): Promise<Semester> {
    const response = await apiClient.get<Semester>(`/semesters/${semesterId}`);
    return response.data;
  },

  async createSemester(request: CreateSemesterRequest): Promise<void> {
    await apiClient.post("/semesters", request);
  },

  async updateSemester(request: UpdateSemesterRequest): Promise<void> {
    await apiClient.put(`/semesters/${request.id}`, request);
  },

  async deleteSemester(semesterId: number): Promise<void> {
    await apiClient.delete(`/semesters/${semesterId}`);
  },
};
