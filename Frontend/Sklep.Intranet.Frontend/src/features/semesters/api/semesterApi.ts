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

  async createSemester(request: CreateSemesterRequest): Promise<Semester> {
    const response = await apiClient.post<Semester>("/semesters", request);
    return response.data;
  },

  async updateSemester(request: UpdateSemesterRequest): Promise<Semester> {
    const response = await apiClient.put<Semester>(`/semesters/${request.id}`, request);
    return response.data;
  },

  async deleteSemester(semesterId: number): Promise<void> {
    await apiClient.delete(`/semesters/${semesterId}`);
  },
};
