export type UserRole = 'Admin' | 'Employee' | 'Student' | 'Customer' | string;
export type PortalZone = 'Public' | 'Student' | 'Admin' | 'Employee' | 'Customer' | string;

export type CurrentUser = {
  id: string;
  userName: string;
  email: string;
  portalZone: PortalZone;
  isEmailConfirmed: boolean;
  isActive: boolean;
  roles: UserRole[];
  buyerProfileId: number | null;
  hasBuyerProfile: boolean;
  studentProfileId: number | null;
  hasStudentProfile: boolean;
  hasLinkedPortalStudentAccount: boolean;
  workerId?: number | null;
  hasWorkerProfile?: boolean;
  lecturerId?: number | null;
  hasLecturerProfile?: boolean;
  institutionalEmail: string;
  displayName: string;
  portalFunctions?: string[];
};

export type AuthSession = {
  token: string;
  expiresAtUtc: string;
  refreshToken: string;
  refreshExpiresAtUtc: string;
  refreshIdleExpiresAtUtc: string;
  user: CurrentUser;
};

export type AuthResponse = {
  token: string;
  expiresAtUtc: string;
  refreshToken: string;
  refreshExpiresAtUtc: string;
  refreshIdleExpiresAtUtc: string;
  user: CurrentUser;
};

export type MobileLoginExchangeRequest = {
  code: string;
  codeVerifier: string;
};
