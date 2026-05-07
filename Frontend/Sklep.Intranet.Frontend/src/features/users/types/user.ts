export interface User {
  id: string;
  userName: string;
  email: string;
  roles: string[];
  rolesLabel: string;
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

export interface UserListItem {
  id: string;
  userName: string;
  email: string;
  rolesLabel: string;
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
  id: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
}

export interface UpdateUserRolesRequest {
  id: string;
  roles: string[];
}

export interface SetUserPasswordRequest {
  id: string;
  newPassword: string;
  confirmPassword: string;
}
