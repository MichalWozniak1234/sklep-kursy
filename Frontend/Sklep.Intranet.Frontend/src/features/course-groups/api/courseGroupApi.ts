import { apiClient } from "@/api/axios";
import type {
  AddCourseGroupMemberRequest,
  CourseGroup,
  CourseGroupListItem,
  CourseGroupMemberListItem,
  CourseGroupMemberPickerItem,
  CreateCourseGroupRequest,
  ImportCourseGroupMembersRequest,
  UpdateCourseGroupRequest,
} from "@/features/course-groups/types/courseGroup";
import type {
  CourseGroupSortDirection,
  CourseGroupSortKey,
} from "@/features/course-groups/types/courseGroupForm";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface CourseGroupListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  courseId?: number;
  isActive?: boolean;
  sortKey?: CourseGroupSortKey;
  sortDirection?: CourseGroupSortDirection;
}

export const courseGroupApi = {
  async getCourseGroupList(query: CourseGroupListQuery = {}): Promise<PagedResult<CourseGroupListItem>> {
    const response = await apiClient.get<PagedResult<CourseGroupListItem>>("/coursegroups", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        courseId: query.courseId,
        isActive: query.isActive,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getCourseGroupLookupList(courseId?: number): Promise<CourseGroupListItem[]> {
    const response = await apiClient.get<CourseGroupListItem[]>("/coursegroups/lookup", {
      params: courseId ? { courseId } : undefined,
    });
    return response.data;
  },

  async getCourseGroupFormById(courseGroupId: number): Promise<CourseGroup> {
    const response = await apiClient.get<CourseGroup>(`/coursegroups/${courseGroupId}`);
    return response.data;
  },

  async getCourseGroupMembers(
    courseGroupId: number,
    query: { page?: number; pageSize?: number; search?: string } = {}
  ): Promise<PagedResult<CourseGroupMemberListItem>> {
    const response = await apiClient.get<PagedResult<CourseGroupMemberListItem>>(
      `/coursegroups/${courseGroupId}/members`,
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

  async getMemberPickerItems(
    courseGroupId: number,
    query: { page?: number; pageSize?: number; search?: string; courseId?: string } = {}
  ): Promise<PagedResult<CourseGroupMemberPickerItem>> {
    const response = await apiClient.get<PagedResult<CourseGroupMemberPickerItem>>(
      `/coursegroups/${courseGroupId}/member-picker`,
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
          search: query.search || undefined,
          courseId: query.courseId ? Number(query.courseId) : undefined,
        },
      }
    );
    return response.data;
  },

  async createCourseGroup(request: CreateCourseGroupRequest): Promise<CourseGroup> {
    const response = await apiClient.post<CourseGroup>("/coursegroups", request);
    return response.data;
  },

  async updateCourseGroup(request: UpdateCourseGroupRequest): Promise<CourseGroup> {
    const response = await apiClient.put<CourseGroup>(`/coursegroups/${request.id}`, request);
    return response.data;
  },

  async addMember(
    courseGroupId: number,
    request: AddCourseGroupMemberRequest
  ): Promise<CourseGroupMemberListItem> {
    const response = await apiClient.post<CourseGroupMemberListItem>(
      `/coursegroups/${courseGroupId}/members`,
      request
    );
    return response.data;
  },

  async importMembers(
    courseGroupId: number,
    request: ImportCourseGroupMembersRequest
  ): Promise<CourseGroupMemberListItem[]> {
    const response = await apiClient.post<CourseGroupMemberListItem[]>(
      `/coursegroups/${courseGroupId}/members/import`,
      request
    );
    return response.data;
  },

  async deleteMember(courseGroupId: number, memberId: number): Promise<void> {
    await apiClient.delete(`/coursegroups/${courseGroupId}/members/${memberId}`);
  },

  async deleteCourseGroup(courseGroupId: number): Promise<void> {
    await apiClient.delete(`/coursegroups/${courseGroupId}`);
  },
};
