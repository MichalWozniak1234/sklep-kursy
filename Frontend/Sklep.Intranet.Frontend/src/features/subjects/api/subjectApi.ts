import type {
  Subject,
  SubjectCourseSetupItem,
  SubjectListItem,
  CreateSubjectRequest,
  UpdateSubjectRequest,
} from "@/features/subjects/types/subject";
import type { SubjectSortKey } from "@/features/subjects/types/subjectForm";
import { apiClient } from "@/api/axios";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface SubjectListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryIds?: string[];
  sortKey?: SubjectSortKey;
  sortDirection?: SortDirection;
}

export const subjectApi = {
  async getSubjectList(query: SubjectListQuery = {}): Promise<PagedResult<SubjectListItem>> {
    const response = await apiClient.get<PagedResult<SubjectListItem>>("/subjects", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        categoryIds: query.categoryIds?.length ? query.categoryIds.join(",") : undefined,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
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
