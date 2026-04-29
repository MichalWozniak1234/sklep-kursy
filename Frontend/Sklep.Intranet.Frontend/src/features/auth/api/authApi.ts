import { apiClient } from "@/api/axios";
import type { AuthResponse, CurrentUser, LoginRequest } from "@/features/auth/types/auth";

export const authApi = {
  async login(request: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/login", request);
    return response.data;
  },

  async getCurrentUser(): Promise<CurrentUser> {
    const response = await apiClient.get<CurrentUser>("/auth/me");
    return response.data;
  },
};
