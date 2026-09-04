import type {
  CreateUserRequest,
  SetUserPasswordRequest,
  UpdateUserRequest,
  UpdateUserRolesRequest,
  User,
  UserListItem,
} from "@/features/users/types/user";
import type { UserSortDirection, UserSortKey } from "@/features/users/types/userForm";
import { apiClient } from "@/api/axios";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface UserListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  activityStatus?: string;
  emailStatus?: string;
  hasBuyerProfile?: string;
  includeDeleted?: boolean;
  sortKey?: UserSortKey;
  sortDirection?: UserSortDirection;
}

export const userApi = {
  async getUserList(query: UserListQuery = {}): Promise<PagedResult<UserListItem>> {
    const response = await apiClient.get<PagedResult<UserListItem>>("/users", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        activityStatus: query.activityStatus || undefined,
        emailStatus: query.emailStatus || undefined,
        hasBuyerProfile: query.hasBuyerProfile || undefined,
        includeDeleted: query.includeDeleted ?? false,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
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
