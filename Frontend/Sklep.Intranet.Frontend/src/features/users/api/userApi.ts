import type {
  CreateUserRequest,
  SetUserPasswordRequest,
  UpdateUserRequest,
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

  async getUserById(userId: number): Promise<User> {
    const response = await apiClient.get<User>(`/users/${userId}`);
    return response.data;
  },

  async createUser(request: CreateUserRequest): Promise<void> {
    await apiClient.post("/users", request);
  },

  async updateUser(request: UpdateUserRequest): Promise<void> {
    await apiClient.put(`/users/${request.id}`, request);
  },

  async setPassword(request: SetUserPasswordRequest): Promise<void> {
    await apiClient.post(`/users/${request.id}/set-password`, request);
  },

  async activateUser(userId: number): Promise<void> {
    await apiClient.post(`/users/${userId}/activate`);
  },

  async deactivateUser(userId: number): Promise<void> {
    await apiClient.post(`/users/${userId}/deactivate`);
  },

  async confirmEmail(userId: number): Promise<void> {
    await apiClient.post(`/users/${userId}/confirm-email`);
  },

  async unconfirmEmail(userId: number): Promise<void> {
    await apiClient.post(`/users/${userId}/unconfirm-email`);
  },

  async deleteUser(userId: number): Promise<void> {
    await apiClient.delete(`/users/${userId}`);
  },

  async restoreUser(userId: number): Promise<void> {
    await apiClient.post(`/users/${userId}/restore`);
  },
};
