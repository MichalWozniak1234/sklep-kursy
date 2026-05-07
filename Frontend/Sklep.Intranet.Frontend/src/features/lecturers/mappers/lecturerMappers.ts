import axios from "axios";
import type {
  CreateLecturerRequest,
  Lecturer,
  LecturerListItem,
  UpdateLecturerRequest,
} from "@/features/lecturers/types/lecturer";
import type { LecturerFormState } from "@/features/lecturers/types/lecturerForm";
import { createValidationResult } from "@/utils/validation";

export function toLecturerFormState(lecturer: Lecturer): LecturerFormState {
  return {
    id: lecturer.id,
    lecturerTitleId: lecturer.lecturerTitleId ? String(lecturer.lecturerTitleId) : "",
    firstName: lecturer.firstName,
    lastName: lecturer.lastName,
    email: lecturer.email,
    phoneNumber: lecturer.phoneNumber,
    biography: lecturer.biography,
  };
}

export function toLecturerListItem(lecturer: Lecturer): LecturerListItem {
  return {
    id: lecturer.id,
    lecturerTitleId: lecturer.lecturerTitleId,
    lecturerTitleName: lecturer.lecturerTitleName,
    firstName: lecturer.firstName,
    lastName: lecturer.lastName,
    email: lecturer.email,
    phoneNumber: lecturer.phoneNumber,
    fullName: lecturer.fullName,
  };
}

export function getLecturerValidationResult(formState: LecturerFormState) {
  const firstNameMissing = !formState.firstName.trim();
  const lastNameMissing = !formState.lastName.trim();
  const emailValue = formState.email.trim();
  const emailMissing = emailValue.length === 0;
  const emailInvalid =
    emailValue.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);
  const phoneValue = formState.phoneNumber.trim();
  const phoneMissing = phoneValue.length === 0;
  const phoneInvalid =
    phoneValue.length > 0 && !/^[+]?[\d\s().-]{5,}$/.test(phoneValue);

  return createValidationResult(
    [
      ["firstName", firstNameMissing ? "Uzupelnij imie prowadzacego." : null],
      ["lastName", lastNameMissing ? "Uzupelnij nazwisko prowadzacego." : null],
      ["email", emailMissing ? "Uzupelnij adres e-mail prowadzacego." : emailInvalid ? "Adres e-mail ma nieprawidlowy format." : null],
      ["phoneNumber", phoneMissing ? "Uzupelnij numer telefonu prowadzacego." : phoneInvalid ? "Numer telefonu ma nieprawidlowy format." : null],
    ],
    [
      ...(firstNameMissing ? ["Imie"] : []),
      ...(lastNameMissing ? ["Nazwisko"] : []),
      ...(emailMissing || emailInvalid ? ["E-mail"] : []),
      ...(phoneMissing || phoneInvalid ? ["Telefon"] : []),
    ]
  );
}

export function getLecturerValidationError(formState: LecturerFormState) {
  return getLecturerValidationResult(formState).message;
}

export function toCreateLecturerRequest(
  formState: LecturerFormState
): CreateLecturerRequest {
  return {
    lecturerTitleId: formState.lecturerTitleId.trim()
      ? Number(formState.lecturerTitleId)
      : null,
    firstName: formState.firstName.trim(),
    lastName: formState.lastName.trim(),
    email: formState.email.trim(),
    phoneNumber: formState.phoneNumber.trim(),
    biography: formState.biography.trim(),
  };
}

export function toUpdateLecturerRequest(
  formState: LecturerFormState
): UpdateLecturerRequest {
  return {
    id: formState.id!,
    lecturerTitleId: formState.lecturerTitleId.trim()
      ? Number(formState.lecturerTitleId)
      : null,
    firstName: formState.firstName.trim(),
    lastName: formState.lastName.trim(),
    email: formState.email.trim(),
    phoneNumber: formState.phoneNumber.trim(),
    biography: formState.biography.trim(),
  };
}

export function getLecturersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}
