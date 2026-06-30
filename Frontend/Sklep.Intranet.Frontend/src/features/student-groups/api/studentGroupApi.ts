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

export const studentGroupApi = {
  async getStudentGroupList(): Promise<StudentGroupListItem[]> {
    const response = await apiClient.get<StudentGroupListItem[]>("/studentgroups");
    return response.data;
  },

  async getStudentGroupFormById(studentGroupId: number): Promise<StudentGroup> {
    const response = await apiClient.get<StudentGroup>(`/studentgroups/${studentGroupId}`);
    return response.data;
  },

  async getMemberPickerItems(studentGroupId: number): Promise<StudentGroupMemberPickerItem[]> {
    const response = await apiClient.get<StudentGroupMemberPickerItem[]>(
      `/studentgroups/${studentGroupId}/member-picker`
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
