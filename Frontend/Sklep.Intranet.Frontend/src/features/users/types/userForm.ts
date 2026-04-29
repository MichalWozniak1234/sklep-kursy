export type UserSortKey =
  | "id"
  | "userName"
  | "email"
  | "rolesLabel"
  | "emailConfirmationLabel"
  | "createDatetimeAt"
  | "status";

export type UserSortDirection = "asc" | "desc";
export type UserTab = "account" | "security" | "summary";

export interface UserFormState {
  id: string | null;
  userName: string;
  email: string;
  roles: string[];
  password: string;
  confirmPassword: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
  isDeleted: boolean;
}

export interface UserFiltersState {
  searchText: string;
  activityStatus: string;
  emailStatus: string;
  hasBuyerProfile: string;
  includeDeleted: boolean;
}

export type EditableUserField = keyof UserFormState;

export const emptyUserFormState: UserFormState = {
  id: null,
  userName: "",
  email: "",
  roles: [],
  password: "",
  confirmPassword: "",
  isEmailConfirmed: false,
  isActive: true,
  isDeleted: false,
};

export const initialUserFiltersState: UserFiltersState = {
  searchText: "",
  activityStatus: "",
  emailStatus: "",
  hasBuyerProfile: "",
  includeDeleted: false,
};

export const numericUserSortKeys: UserSortKey[] = [];
