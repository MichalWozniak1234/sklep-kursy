import { apiClient } from "@/api/axios";
import type {
  University,
  CreateUniversityRequest,
  UpdateUniversityRequest,
} from "@/features/universities/types/university";

export const universityApi = {
  async getAllUniversities(): Promise<University[]> {
    const response = await apiClient.get<University[]>("/universities");
    return response.data;
  },

  async createUniversity(request: CreateUniversityRequest): Promise<University> {
    const response = await apiClient.post<University>("/universities", request);
    return response.data;
  },

  async updateUniversity(request: UpdateUniversityRequest): Promise<University> {
    const response = await apiClient.put<University>(
      `/universities/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteUniversity(id: number): Promise<void> {
    await apiClient.delete(`/universities/${id}`);
  },
};
