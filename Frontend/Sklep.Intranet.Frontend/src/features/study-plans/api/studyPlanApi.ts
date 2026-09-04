import { apiClient } from "@/api/axios";
import type {
  AssignStudentsToStudyPlanRequest,
  CreateStudyPlanRequest,
  StudyPlan,
  StudyPlanItem,
  StudyPlanListItem,
  StudyPlanStudentAssignment,
  StudyPlanUnlockRule,
  UpdateStudyPlanRequest,
  UpdateStudyPlanSemesterItemsRequest,
  UpdateStudyPlanUnlockRulesRequest,
} from "../types/studyPlan";
import type { StudyPlanSortKey } from "../types/studyPlanForm";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface StudyPlanListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: number;
  sortKey?: StudyPlanSortKey;
  sortDirection?: SortDirection;
}

export const studyPlanApi = {
  async getList(query: StudyPlanListQuery = {}): Promise<PagedResult<StudyPlanListItem>> {
    const response = await apiClient.get<PagedResult<StudyPlanListItem>>("/studyplans", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        type: query.type,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getPickerItems(): Promise<StudyPlanListItem[]> {
    const response = await apiClient.get<StudyPlanListItem[]>("/studyplans/picker");
    return response.data;
  },

  async getById(id: number): Promise<StudyPlan> {
    const response = await apiClient.get<StudyPlan>(`/studyplans/${id}`);
    return response.data;
  },

  async getSemesterItems(studyPlanId: number, semesterNumber: number): Promise<StudyPlanItem[]> {
    const response = await apiClient.get<StudyPlanItem[]>(
      `/studyplans/${studyPlanId}/semesters/${semesterNumber}/items`,
    );
    return response.data;
  },

  async getUnlockRules(studyPlanId: number): Promise<StudyPlanUnlockRule[]> {
    const response = await apiClient.get<StudyPlanUnlockRule[]>(`/studyplans/${studyPlanId}/unlock-rules`);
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

  async getStudents(
    studyPlanId: number,
    query: { page?: number; pageSize?: number; search?: string } = {},
  ): Promise<PagedResult<StudyPlanStudentAssignment>> {
    const response = await apiClient.get<PagedResult<StudyPlanStudentAssignment>>(
      `/studyplans/${studyPlanId}/students`,
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
          search: query.search || undefined,
        },
      },
    );
    return response.data;
  },

  async assignStudents(request: AssignStudentsToStudyPlanRequest): Promise<StudyPlan> {
    const response = await apiClient.post<StudyPlan>(
      `/studyplans/${request.studyPlanId}/assign-students`,
      {
        studyPlanId: request.studyPlanId,
        studentProfileIds: request.studentProfileIds,
        removedStudentProfileIds: request.removedStudentProfileIds ?? [],
        primaryStudentProfileId: request.primaryStudentProfileId,
      },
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
