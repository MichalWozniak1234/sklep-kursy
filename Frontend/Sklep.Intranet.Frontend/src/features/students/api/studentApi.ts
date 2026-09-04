import { apiClient } from "@/api/axios";
import type {
  CreateStudentRequest,
  Student,
  StudentListItem,
  StudentPickerItem,
  UpdateStudentRequest,
} from "@/features/students/types/student";
import type { StudentSortKey } from "@/features/students/types/studentForm";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface StudentListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  studyMode?: number;
  status?: number;
  sortKey?: StudentSortKey;
  sortDirection?: SortDirection;
}

export const studentApi = {
  async getStudentList(query: StudentListQuery = {}): Promise<PagedResult<StudentListItem>> {
    const response = await apiClient.get<PagedResult<StudentListItem>>("/students", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        studyMode: query.studyMode,
        status: query.status,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getStudentPickerItems(
    query: { page?: number; pageSize?: number; search?: string; excludeStudyPlanId?: number } = {},
  ): Promise<PagedResult<StudentPickerItem>> {
    const response = await apiClient.get<PagedResult<StudentPickerItem>>("/students/picker", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        excludeStudyPlanId: query.excludeStudyPlanId,
      },
    });
    return response.data;
  },

  async getStudentFormById(studentId: number): Promise<Student> {
    const response = await apiClient.get<Student>(`/students/${studentId}`);
    return response.data;
  },

  async createStudent(request: CreateStudentRequest): Promise<Student> {
    const response = await apiClient.post<Student>("/students", request);
    return response.data;
  },

  async updateStudent(request: UpdateStudentRequest): Promise<Student> {
    const response = await apiClient.put<Student>(`/students/${request.id}`, request);
    return response.data;
  },

  async deleteStudent(studentId: number): Promise<void> {
    await apiClient.delete(`/students/${studentId}`);
  },
};
