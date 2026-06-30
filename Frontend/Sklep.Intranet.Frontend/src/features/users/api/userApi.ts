import type {
  CreateUserRequest,
  SetUserPasswordRequest,
  UpdateUserRequest,
  UpdateUserRolesRequest,
  User,
  UserListItem,
} from "@/features/users/types/user";
import { apiClient } from "@/api/axios";

export const userApi = {
  async getUserList(includeDeleted = false): Promise<UserListItem[]> {
    const response = await apiClient.get<UserListItem[]>("/users", {
      params: { includeDeleted },
    });
    return response.data;
  },

  async getUserFormById(userId: string): Promise<User> {
    const response = await apiClient.get<User>(`/users/${userId}`);
    return response.data;
  },

  async createUser(request: CreateUserRequest): Promise<User> {
    const response = await apiClient.post<User>("/users", request);
    return response.data;
  },

  async updateUser(request: UpdateUserRequest): Promise<User> {
    const response = await apiClient.put<User>(`/users/${request.id}`, request);
    return response.data;
  },

  async getAvailableRoles(): Promise<string[]> {
    const response = await apiClient.get<string[]>("/users/roles/available");
    return response.data;
  },

  async updateUserRoles(request: UpdateUserRolesRequest): Promise<User> {
    const response = await apiClient.put<User>(`/users/${request.id}/roles`, request);
    return response.data;
  },

  async setPassword(request: SetUserPasswordRequest): Promise<void> {
    await apiClient.post(`/users/${request.id}/set-password`, request);
  },

  async activateUser(userId: string): Promise<void> {
    await apiClient.post(`/users/${userId}/activate`);
  },

  async deactivateUser(userId: string): Promise<void> {
    await apiClient.post(`/users/${userId}/deactivate`);
  },

  async confirmEmail(userId: string): Promise<void> {
    await apiClient.post(`/users/${userId}/confirm-email`);
  },

  async unconfirmEmail(userId: string): Promise<void> {
    await apiClient.post(`/users/${userId}/unconfirm-email`);
  },

  async deleteUser(userId: string): Promise<void> {
    await apiClient.delete(`/users/${userId}`);
  },

  async restoreUser(userId: string): Promise<void> {
    await apiClient.post(`/users/${userId}/restore`);
  },
};
