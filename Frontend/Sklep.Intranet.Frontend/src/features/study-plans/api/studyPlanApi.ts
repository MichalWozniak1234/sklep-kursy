import { apiClient } from "@/api/axios";
import type {
  AssignStudentsToStudyPlanRequest,
  CreateStudyPlanRequest,
  StudyPlan,
  StudyPlanListItem,
  UpdateStudyPlanRequest,
  UpdateStudyPlanSemesterItemsRequest,
  UpdateStudyPlanUnlockRulesRequest,
} from "../types/studyPlan";

export const studyPlanApi = {
  async getAll(): Promise<StudyPlanListItem[]> {
    const response = await apiClient.get<StudyPlanListItem[]>("/studyplans");
    return response.data;
  },

  async getById(id: number): Promise<StudyPlan> {
    const response = await apiClient.get<StudyPlan>(`/studyplans/${id}`);
    return response.data;
  },

  async create(request: CreateStudyPlanRequest): Promise<StudyPlan> {
    const response = await apiClient.post<StudyPlan>("/studyplans", request);
    return response.data;
  },

  async update(request: UpdateStudyPlanRequest): Promise<StudyPlan> {
    const response = await apiClient.put<StudyPlan>(`/studyplans/${request.id}`, request);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/studyplans/${id}`);
  },

  async updateSemesterItems(request: UpdateStudyPlanSemesterItemsRequest): Promise<StudyPlan> {
    const response = await apiClient.put<StudyPlan>(
      `/studyplans/${request.studyPlanId}/semesters/${request.semesterNumber}/items`,
      request,
    );
    return response.data;
  },

  async updateUnlockRules(request: UpdateStudyPlanUnlockRulesRequest): Promise<StudyPlan> {
    const response = await apiClient.put<StudyPlan>(
      `/studyplans/${request.studyPlanId}/unlock-rules`,
      request,
    );
    return response.data;
  },

  async assignStudents(request: AssignStudentsToStudyPlanRequest): Promise<StudyPlan> {
    const response = await apiClient.post<StudyPlan>(
      `/studyplans/${request.studyPlanId}/assign-students`,
      request,
    );
    return response.data;
  },

  async removeStudent(studyPlanId: number, studentProfileId: number): Promise<void> {
    await apiClient.delete(`/studyplans/${studyPlanId}/students/${studentProfileId}`);
  },

  async syncEnrollments(studyPlanId: number): Promise<void> {
    await apiClient.post(`/studyplans/${studyPlanId}/sync-enrollments`);
  },
};
