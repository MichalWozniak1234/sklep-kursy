export interface User {
  id: number;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  emailConfirmationLabel: string;
  isActive: boolean;
  activeLabel: string;
  isDeleted: boolean;
  statusLabel: string;
  lastLoginAt: string | null;
  createDatetimeAt: string;
  buyerProfileId: number | null;
  hasBuyerProfile: boolean;
  buyerProfileFullName: string;
}

export interface CreateUserRequest {
  userName: string;
  email: string;
  password: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
}

export interface UpdateUserRequest {
  id: number;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
}

export interface SetUserPasswordRequest {
  id: number;
  newPassword: string;
  confirmPassword: string;
}
