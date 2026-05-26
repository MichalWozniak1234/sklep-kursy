export interface CurrentUser {
  id: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
  roles: string[];
  buyerProfileId: number | null;
  hasBuyerProfile: boolean;
  studentProfileId: number | null;
  hasStudentProfile: boolean;
  hasLinkedPortalStudentAccount: boolean;
  institutionalEmail: string;
  displayName: string;
}

export interface AuthResponse {
  token: string;
  expiresAtUtc: string;
  user: CurrentUser;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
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
