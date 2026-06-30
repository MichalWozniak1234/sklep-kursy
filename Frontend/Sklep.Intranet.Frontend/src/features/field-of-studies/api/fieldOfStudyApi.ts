import { apiClient } from "@/api/axios";
import type {
  FieldOfStudy,
  CreateFieldOfStudyRequest,
  UpdateFieldOfStudyRequest,
} from "@/features/field-of-studies/types/fieldOfStudy";

export const fieldOfStudyApi = {
  async getAllFieldOfStudies(): Promise<FieldOfStudy[]> {
    const response = await apiClient.get<FieldOfStudy[]>("/fieldofstudies");
    return response.data;
  },

  async createFieldOfStudy(request: CreateFieldOfStudyRequest): Promise<FieldOfStudy> {
    const response = await apiClient.post<FieldOfStudy>("/fieldofstudies", request);
    return response.data;
  },

  async updateFieldOfStudy(request: UpdateFieldOfStudyRequest): Promise<FieldOfStudy> {
    const response = await apiClient.put<FieldOfStudy>(
      `/fieldofstudies/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteFieldOfStudy(id: number): Promise<void> {
    await apiClient.delete(`/fieldofstudies/${id}`);
  },
};
