import { apiClient } from "@/api/axios";
import type {
  Specialization,
  CreateSpecializationRequest,
  UpdateSpecializationRequest,
} from "@/features/specializations/types/specialization";

export const specializationApi = {
  async getAllSpecializations(): Promise<Specialization[]> {
    const response = await apiClient.get<Specialization[]>("/specializations");
    return response.data;
  },

  async createSpecialization(request: CreateSpecializationRequest): Promise<Specialization> {
    const response = await apiClient.post<Specialization>("/specializations", request);
    return response.data;
  },

  async updateSpecialization(request: UpdateSpecializationRequest): Promise<Specialization> {
    const response = await apiClient.put<Specialization>(
      `/specializations/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteSpecialization(id: number): Promise<void> {
    await apiClient.delete(`/specializations/${id}`);
  },
};
