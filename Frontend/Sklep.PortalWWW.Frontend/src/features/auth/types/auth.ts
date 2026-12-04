export interface CurrentUser {
  id: string;
  userName: string;
  email: string;
  portalZone: "Public" | "Student" | "Admin" | "Employee" | "Customer";
  isEmailConfirmed: boolean;
  isActive: boolean;
  roles: string[];
  buyerProfileId: number | null;
  hasBuyerProfile: boolean;
  studentProfileId: number | null;
  hasStudentProfile: boolean;
  hasLinkedPortalStudentAccount: boolean;
  workerId: number | null;
  hasWorkerProfile: boolean;
  lecturerId: number | null;
  hasLecturerProfile: boolean;
  institutionalEmail: string;
  displayName: string;
  portalFunctions: string[];
}

export interface AuthResponse {
  token: string;
  expiresAtUtc: string;
  refreshToken: string;
  refreshExpiresAtUtc: string;
  refreshIdleExpiresAtUtc: string;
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

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface LogoutRequest {
  refreshToken: string;
}

export interface AuthSession {
  token: string;
  expiresAtUtc: string;
  refreshToken: string;
  refreshExpiresAtUtc: string;
  refreshIdleExpiresAtUtc: string;
  user: CurrentUser;
}

export interface MobileLoginTicketRequest {
  state: string;
  codeChallenge: string;
  redirectUri: string;
}

export interface MobileLoginTicketResponse {
  code: string;
  state: string;
  redirectUri: string;
  expiresAtUtc: string;
}
