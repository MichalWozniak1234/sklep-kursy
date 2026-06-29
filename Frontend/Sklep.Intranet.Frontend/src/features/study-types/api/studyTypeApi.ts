import { apiClient } from "@/api/axios";
import type {
  StudyType,
  CreateStudyTypeRequest,
  UpdateStudyTypeRequest,
} from "@/features/study-types/types/studyType";

export const studyTypeApi = {
  async getAllStudyTypes(): Promise<StudyType[]> {
    const response = await apiClient.get<StudyType[]>("/studytypes");
    return response.data;
  },

  async createStudyType(request: CreateStudyTypeRequest): Promise<StudyType> {
    const response = await apiClient.post<StudyType>("/studytypes", request);
    return response.data;
  },

  async updateStudyType(request: UpdateStudyTypeRequest): Promise<StudyType> {
    const response = await apiClient.put<StudyType>(`/studytypes/${request.id}`, request);
    return response.data;
  },

  async deleteStudyType(id: number): Promise<void> {
    await apiClient.delete(`/studytypes/${id}`);
  },
};
