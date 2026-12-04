import { apiClient } from "@/api/axios";
import type {
  AddStudentGroupMemberRequest,
  CreateStudentGroupRequest,
  StudentGroup,
  StudentGroupListItem,
  StudentGroupMemberListItem,
  StudentGroupMemberPickerItem,
  UpdateStudentGroupRequest,
} from "@/features/student-groups/types/studentGroup";
import type {
  StudentGroupSortDirection,
  StudentGroupSortKey,
} from "@/features/student-groups/types/studentGroupForm";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface StudentGroupListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  isActive?: boolean;
  studyPlanId?: number;
  excludeStudyPlanId?: number;
  sortKey?: StudentGroupSortKey;
  sortDirection?: StudentGroupSortDirection;
}

export const studentGroupApi = {
  async getStudentGroupList(
    query: StudentGroupListQuery = {}
  ): Promise<PagedResult<StudentGroupListItem>> {
    const response = await apiClient.get<PagedResult<StudentGroupListItem>>("/studentgroups", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        isActive: query.isActive,
        studyPlanId: query.studyPlanId,
        excludeStudyPlanId: query.excludeStudyPlanId,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getStudentGroupFormById(studentGroupId: number): Promise<StudentGroup> {
    const response = await apiClient.get<StudentGroup>(`/studentgroups/${studentGroupId}`);
    return response.data;
  },

  async getMemberPickerItems(
    studentGroupId: number,
    query: { page?: number; pageSize?: number; search?: string } = {}
  ): Promise<PagedResult<StudentGroupMemberPickerItem>> {
    const response = await apiClient.get<PagedResult<StudentGroupMemberPickerItem>>(
      `/studentgroups/${studentGroupId}/member-picker`,
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
          search: query.search || undefined,
        },
      }
    );
    return response.data;
  },

  async createStudentGroup(request: CreateStudentGroupRequest): Promise<StudentGroup> {
    const response = await apiClient.post<StudentGroup>("/studentgroups", request);
    return response.data;
  },

  async updateStudentGroup(request: UpdateStudentGroupRequest): Promise<StudentGroup> {
    const response = await apiClient.put<StudentGroup>(`/studentgroups/${request.id}`, request);
    return response.data;
  },

  async addMember(
    studentGroupId: number,
    request: AddStudentGroupMemberRequest
  ): Promise<StudentGroupMemberListItem> {
    const response = await apiClient.post<StudentGroupMemberListItem>(
      `/studentgroups/${studentGroupId}/members`,
      request
    );
    return response.data;
  },

  async deleteMember(studentGroupId: number, memberId: number): Promise<void> {
    await apiClient.delete(`/studentgroups/${studentGroupId}/members/${memberId}`);
  },

  async deleteStudentGroup(studentGroupId: number): Promise<void> {
    await apiClient.delete(`/studentgroups/${studentGroupId}`);
  },
};
