import axios from "axios";
import { apiClient } from "@/api/axios";
import type {
  AuthResponse,
  ChangePasswordRequest,
  CurrentUser,
  LoginRequest,
  LogoutRequest,
  MobileLoginTicketRequest,
  MobileLoginTicketResponse,
  RefreshTokenRequest,
  RegisterRequest,
} from "@/features/auth/types/auth";

const authBaseURL = import.meta.env.VITE_API_URL ?? "https://localhost:7184/api";

const authHttp = axios.create({
  baseURL: authBaseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const authApi = {
  async register(request: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/register", request);
    return response.data;
  },

  async login(request: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/login", request);
    return response.data;
  },

  async refresh(request: RefreshTokenRequest): Promise<AuthResponse> {
    const response = await authHttp.post<AuthResponse>("/auth/refresh", request);
    return response.data;
  },

  async logout(request: LogoutRequest): Promise<void> {
    await authHttp.post("/auth/logout", request);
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
