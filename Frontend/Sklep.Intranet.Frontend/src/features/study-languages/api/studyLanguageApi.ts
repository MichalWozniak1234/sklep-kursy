import { apiClient } from "@/api/axios";
import type {
  StudyLanguage,
  CreateStudyLanguageRequest,
  UpdateStudyLanguageRequest,
} from "@/features/study-languages/types/studyLanguage";

export const studyLanguageApi = {
  async getAllStudyLanguages(): Promise<StudyLanguage[]> {
    const response = await apiClient.get<StudyLanguage[]>("/studylanguages");
    return response.data;
  },

  async createStudyLanguage(request: CreateStudyLanguageRequest): Promise<StudyLanguage> {
    const response = await apiClient.post<StudyLanguage>("/studylanguages", request);
    return response.data;
  },

  async updateStudyLanguage(request: UpdateStudyLanguageRequest): Promise<StudyLanguage> {
    const response = await apiClient.put<StudyLanguage>(
      `/studylanguages/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteStudyLanguage(id: number): Promise<void> {
    await apiClient.delete(`/studylanguages/${id}`);
  },
};
