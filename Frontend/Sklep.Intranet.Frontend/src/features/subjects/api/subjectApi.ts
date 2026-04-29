import type { Subject, CreateSubjectRequest, UpdateSubjectRequest } from "@/features/subjects/types/subject";
import { apiClient } from "@/api/axios";

export const subjectApi = {
  async getAllSubjects(): Promise<Subject[]> {
    const response = await apiClient.get<Subject[]>("/subjects");
    return response.data;
  },

  async getSubjectById(subjectId: number): Promise<Subject> {
    const response = await apiClient.get<Subject>(`/subjects/${subjectId}`);
    return response.data;
  },

  async createSubject(request: CreateSubjectRequest): Promise<void> {
    await apiClient.post("/subjects", request);
  },

  async updateSubject(request: UpdateSubjectRequest): Promise<void> {
    await apiClient.put(`/subjects/${request.id}`, request);
  },

  async deleteSubject(subjectId: number): Promise<void> {
    await apiClient.delete(`/subjects/${subjectId}`);
  },
};

