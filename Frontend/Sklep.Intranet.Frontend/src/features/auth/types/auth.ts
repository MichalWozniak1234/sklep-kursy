export interface CurrentUser {
  id: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
  roles: string[];
}

export interface AuthResponse {
  token: string;
  expiresAtUtc: string;
  user: CurrentUser;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface AuthSession {
  token: string;
  expiresAtUtc: string;
  user: CurrentUser;
}
