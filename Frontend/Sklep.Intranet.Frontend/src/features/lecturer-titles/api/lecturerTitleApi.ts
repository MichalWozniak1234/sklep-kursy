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

  async createLecturerTitle(request: CreateLecturerTitleRequest): Promise<LecturerTitle> {
    const response = await apiClient.post<LecturerTitle>("/lecturertitles", request);
    return response.data;
  },

  async updateLecturerTitle(request: UpdateLecturerTitleRequest): Promise<LecturerTitle> {
    const response = await apiClient.put<LecturerTitle>(`/lecturertitles/${request.id}`, request);
    return response.data;
  },

  async deleteLecturerTitle(id: number): Promise<void> {
    await apiClient.delete(`/lecturertitles/${id}`);
  },
};
