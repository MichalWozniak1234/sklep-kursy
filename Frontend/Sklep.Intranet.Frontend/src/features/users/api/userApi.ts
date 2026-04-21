import type {
  CreateUserRequest,
  SetUserPasswordRequest,
  UpdateUserRequest,
  UpdateUserRolesRequest,
  User,
} from "@/features/users/types/user";
import { apiClient } from "@/api/axios";

export const userApi = {
  async getAllUsers(includeDeleted = false): Promise<User[]> {
    const response = await apiClient.get<User[]>("/users", {
      params: { includeDeleted },
    });
    return response.data;
  },

  async getUserById(userId: string): Promise<User> {
    const response = await apiClient.get<User>(`/users/${userId}`);
    return response.data;
  },

  async createUser(request: CreateUserRequest): Promise<void> {
    await apiClient.post("/users", request);
  },

  async updateUser(request: UpdateUserRequest): Promise<void> {
    await apiClient.put(`/users/${request.id}`, request);
  },

  async getAvailableRoles(): Promise<string[]> {
    const response = await apiClient.get<string[]>("/users/roles/available");
    return response.data;
  },

  async updateUserRoles(request: UpdateUserRolesRequest): Promise<void> {
    await apiClient.put(`/users/${request.id}/roles`, request);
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
