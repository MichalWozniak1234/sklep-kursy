import axios from "axios";
import type {
  CreateUserRequest,
  SetUserPasswordRequest,
  UpdateUserRequest,
  User,
  UserListItem,
} from "@/features/users/types/user";
import type { UserFormState } from "@/features/users/types/userForm";
import { createValidationResult } from "@/utils/validation";

export function toUserFormState(user: User): UserFormState {
  return {
    id: user.id,
    userName: user.userName,
    email: user.email,
    roles: user.roles ?? [],
    password: "",
    confirmPassword: "",
    isEmailConfirmed: user.isEmailConfirmed,
    isActive: user.isActive,
    isDeleted: user.isDeleted,
  };
}

export function toUserListItem(user: User): UserListItem {
  return {
    id: user.id,
    userName: user.userName,
    email: user.email,
    rolesLabel: user.rolesLabel,
    isEmailConfirmed: user.isEmailConfirmed,
    emailConfirmationLabel: user.emailConfirmationLabel,
    isActive: user.isActive,
    activeLabel: user.activeLabel,
    isDeleted: user.isDeleted,
    statusLabel: user.statusLabel,
    lastLoginAt: user.lastLoginAt,
    createDatetimeAt: user.createDatetimeAt,
    buyerProfileId: user.buyerProfileId,
    hasBuyerProfile: user.hasBuyerProfile,
    buyerProfileFullName: user.buyerProfileFullName,
  };
}

export function getUserStatusLabel(user: Pick<UserFormState, "isActive" | "isDeleted">) {
  if (user.isDeleted) {
    return "Usunięty";
  }

  return user.isActive ? "Aktywny" : "Nieaktywny";
}

export function getUserValidationResult(formState: UserFormState) {
  const userNameMissing = !formState.userName.trim();
  const emailMissing = !formState.email.trim();

  return createValidationResult(
    [
      ["userName", userNameMissing ? "Uzupełnij login." : null],
      ["email", emailMissing ? "Uzupełnij adres e-mail." : null],
    ],
    [
      ...(userNameMissing ? ["Login"] : []),
      ...(emailMissing ? ["E-mail"] : []),
    ]
  );
}

export function getUserValidationError(formState: UserFormState) {
  return getUserValidationResult(formState).message;
}

export function getCreateUserValidationResult(formState: UserFormState) {
  const baseResult = getUserValidationResult(formState);
  const passwordMissing = !formState.password;
  const confirmPasswordMissing = !formState.confirmPassword;
  const passwordsMismatch =
    !passwordMissing &&
    !confirmPasswordMissing &&
    formState.password !== formState.confirmPassword;

  return createValidationResult(
    [
      ["userName", baseResult.fieldErrors.userName ?? null],
      ["email", baseResult.fieldErrors.email ?? null],
      [
        "password",
        passwordMissing
          ? "Uzupełnij hasło."
          : passwordsMismatch
            ? "Hasła nie są takie same."
            : null,
      ],
      [
        "confirmPassword",
        confirmPasswordMissing
          ? "Uzupełnij potwierdzenie hasła."
          : passwordsMismatch
            ? "Hasła nie są takie same."
            : null,
      ],
    ],
    [
      ...("userName" in baseResult.fieldErrors ? ["Login"] : []),
      ...("email" in baseResult.fieldErrors ? ["E-mail"] : []),
      ...(passwordMissing ? ["Hasło"] : []),
      ...(confirmPasswordMissing ? ["Potwierdzenie hasła"] : []),
      ...(passwordsMismatch ? ["Hasło", "Potwierdzenie hasła"] : []),
    ]
  );
}

export function getCreateUserValidationError(formState: UserFormState) {
  return getCreateUserValidationResult(formState).message;
}

export function getPasswordValidationResult(formState: UserFormState) {
  const passwordMissing = !formState.password;
  const confirmPasswordMissing = !formState.confirmPassword;
  const passwordsMismatch =
    !passwordMissing &&
    !confirmPasswordMissing &&
    formState.password !== formState.confirmPassword;

  return createValidationResult(
    [
      [
        "password",
        passwordMissing
          ? "Uzupełnij nowe hasło."
          : passwordsMismatch
            ? "Hasła nie są takie same."
            : null,
      ],
      [
        "confirmPassword",
        confirmPasswordMissing
          ? "Uzupełnij potwierdzenie hasła."
          : passwordsMismatch
            ? "Hasła nie są takie same."
            : null,
      ],
    ],
    [
      ...(passwordMissing ? ["Hasło"] : []),
      ...(confirmPasswordMissing ? ["Potwierdzenie hasła"] : []),
      ...(passwordsMismatch ? ["Hasło", "Potwierdzenie hasła"] : []),
    ]
  );
}

export function getPasswordValidationError(formState: UserFormState) {
  return getPasswordValidationResult(formState).message;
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
