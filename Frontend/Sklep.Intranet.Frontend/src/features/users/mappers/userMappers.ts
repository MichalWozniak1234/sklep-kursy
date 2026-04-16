import axios from "axios";
import type {
  CreateUserRequest,
  SetUserPasswordRequest,
  UpdateUserRequest,
  User,
} from "@/features/users/types/user";
import type { UserFormState } from "@/features/users/types/userForm";

export function toUserFormState(user: User): UserFormState {
  return {
    id: user.id,
    userName: user.userName,
    email: user.email,
    password: "",
    confirmPassword: "",
    isEmailConfirmed: user.isEmailConfirmed,
    isActive: user.isActive,
    isDeleted: user.isDeleted,
  };
}

export function getUserStatusLabel(user: Pick<UserFormState, "isActive" | "isDeleted">) {
  if (user.isDeleted) {
    return "Usuńiety";
  }

  return user.isActive ? "Aktywny" : "Nieaktywny";
}

export function getUserValidationError(formState: UserFormState) {
  if (!formState.userName.trim() || !formState.email.trim()) {
    return "Login i e-mail są wymagane.";
  }

  return "";
}

export function getCreateUserValidationError(formState: UserFormState) {
  const baseValidationError = getUserValidationError(formState);
  if (baseValidationError) {
    return baseValidationError;
  }

  if (!formState.password || !formState.confirmPassword) {
    return "Hasło i potwierdzenie hasła są wymagane przy tworzeniu.";
  }

  if (formState.password !== formState.confirmPassword) {
    return "Hasla nie są takie same.";
  }

  return "";
}

export function getPasswordValidationError(formState: UserFormState) {
  if (!formState.password || !formState.confirmPassword) {
    return "Podaj nowe hasło i jego potwierdzenie.";
  }

  if (formState.password !== formState.confirmPassword) {
    return "Hasla nie są takie same.";
  }

  return "";
}

export function toCreateUserRequest(formState: UserFormState): CreateUserRequest {
  return {
    userName: formState.userName.trim(),
    email: formState.email.trim(),
    password: formState.password,
    isEmailConfirmed: formState.isEmailConfirmed,
    isActive: formState.isActive,
  };
}

export function toUpdateUserRequest(formState: UserFormState): UpdateUserRequest {
  return {
    id: formState.id!,
    userName: formState.userName.trim(),
    email: formState.email.trim(),
    isEmailConfirmed: formState.isEmailConfirmed,
    isActive: formState.isActive,
  };
}

export function toSetUserPasswordRequest(formState: UserFormState): SetUserPasswordRequest {
  return {
    id: formState.id!,
    newPassword: formState.password,
    confirmPassword: formState.confirmPassword,
  };
}

export function getUsersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}
