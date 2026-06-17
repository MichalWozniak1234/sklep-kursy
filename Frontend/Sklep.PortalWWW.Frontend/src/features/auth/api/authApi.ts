import { apiClient } from "@/api/axios";
import type {
  AuthResponse,
  ChangePasswordRequest,
  CurrentUser,
  LoginRequest,
  MobileLoginTicketRequest,
  MobileLoginTicketResponse,
  RegisterRequest,
} from "@/features/auth/types/auth";

export const authApi = {
  async register(request: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/register", request);
    return response.data;
  },

  async login(request: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/login", request);
    return response.data;
  },

  async getCurrentUser(): Promise<CurrentUser> {
    const response = await apiClient.get<CurrentUser>("/auth/me");
    return response.data;
  },

  async changePassword(request: ChangePasswordRequest): Promise<void> {
    await apiClient.post("/auth/change-password", request);
  },

  async createMobileLoginTicket(
    request: MobileLoginTicketRequest
  ): Promise<MobileLoginTicketResponse> {
    const response = await apiClient.post<MobileLoginTicketResponse>(
      "/auth/mobile-login-ticket",
      request
    );
    return response.data;
  },
};
