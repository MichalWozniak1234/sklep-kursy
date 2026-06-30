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

export const courseGroupApi = {
  async getCourseGroupList(courseId?: string): Promise<CourseGroupListItem[]> {
    const response = await apiClient.get<CourseGroupListItem[]>("/coursegroups", {
      params: courseId ? { courseId } : undefined,
    });
    return response.data;
  },

  async getCourseGroupFormById(courseGroupId: number): Promise<CourseGroup> {
    const response = await apiClient.get<CourseGroup>(`/coursegroups/${courseGroupId}`);
    return response.data;
  },

  async getMemberPickerItems(
    courseGroupId: number,
    courseId?: string
  ): Promise<CourseGroupMemberPickerItem[]> {
    const response = await apiClient.get<CourseGroupMemberPickerItem[]>(
      `/coursegroups/${courseGroupId}/member-picker`,
      { params: courseId ? { courseId } : undefined }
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
