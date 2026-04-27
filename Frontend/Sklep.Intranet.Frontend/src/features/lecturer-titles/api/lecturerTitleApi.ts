import { apiClient } from "@/api/axios";
import type {
  CreateLecturerTitleRequest,
  LecturerTitle,
  UpdateLecturerTitleRequest,
} from "@/features/lecturer-titles/types/lecturerTitle";

export const lecturerTitleApi = {
  async getAllLecturerTitles(): Promise<LecturerTitle[]> {
    const response = await apiClient.get<LecturerTitle[]>("/lecturertitles");
    return response.data;
  },

  async createLecturerTitle(request: CreateLecturerTitleRequest): Promise<void> {
    await apiClient.post("/lecturertitles", request);
  },

  async updateLecturerTitle(request: UpdateLecturerTitleRequest): Promise<void> {
    await apiClient.put(`/lecturertitles/${request.id}`, request);
  },

  async deleteLecturerTitle(id: number): Promise<void> {
    await apiClient.delete(`/lecturertitles/${id}`);
  },
};
