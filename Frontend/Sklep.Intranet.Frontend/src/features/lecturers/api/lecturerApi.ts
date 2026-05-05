import type {
  CreateLecturerRequest,
  Lecturer,
  UpdateLecturerRequest,
} from "@/features/lecturers/types/lecturer";
import { apiClient } from "@/api/axios";

export const lecturerApi = {
  async getAllLecturers(): Promise<Lecturer[]> {
    const response = await apiClient.get<Lecturer[]>("/lecturers");
    return response.data;
  },

  async getLecturerById(lecturerId: number): Promise<Lecturer> {
    const response = await apiClient.get<Lecturer>(`/lecturers/${lecturerId}`);
    return response.data;
  },

  async createLecturer(request: CreateLecturerRequest): Promise<Lecturer> {
    const response = await apiClient.post<Lecturer>("/lecturers", request);
    return response.data;
  },

  async updateLecturer(request: UpdateLecturerRequest): Promise<Lecturer> {
    const response = await apiClient.put<Lecturer>(`/lecturers/${request.id}`, request);
    return response.data;
  },

  async deleteLecturer(lecturerId: number): Promise<void> {
    await apiClient.delete(`/lecturers/${lecturerId}`);
  },
};
