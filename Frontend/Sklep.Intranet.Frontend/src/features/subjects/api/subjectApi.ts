import type {
  Subject,
  SubjectCourseSetupItem,
  SubjectListItem,
  CreateSubjectRequest,
  UpdateSubjectRequest,
} from "@/features/subjects/types/subject";
import { apiClient } from "@/api/axios";

export const subjectApi = {
  async getSubjectList(): Promise<SubjectListItem[]> {
    const response = await apiClient.get<SubjectListItem[]>("/subjects");
    return response.data;
  },

  async getSubjectCourseSetupItems(): Promise<SubjectCourseSetupItem[]> {
    const response = await apiClient.get<SubjectCourseSetupItem[]>("/subjects/course-setup");
    return response.data;
  },

  async getSubjectFormById(subjectId: number): Promise<Subject> {
    const response = await apiClient.get<Subject>(`/subjects/${subjectId}`);
    return response.data;
  },

  async createSubject(request: CreateSubjectRequest): Promise<Subject> {
    const response = await apiClient.post<Subject>("/subjects", request);
    return response.data;
  },

  async updateSubject(request: UpdateSubjectRequest): Promise<Subject> {
    const response = await apiClient.put<Subject>(`/subjects/${request.id}`, request);
    return response.data;
  },

  async deleteSubject(subjectId: number): Promise<void> {
    await apiClient.delete(`/subjects/${subjectId}`);
  },
};

