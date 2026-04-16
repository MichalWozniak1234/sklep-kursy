import axios from "axios";
import type {
  CreateLecturerRequest,
  Lecturer,
  UpdateLecturerRequest,
} from "@/features/lecturers/types/lecturer";
import type { LecturerFormState } from "@/features/lecturers/types/lecturerForm";

export function toLecturerFormState(lecturer: Lecturer): LecturerFormState {
  return {
    id: lecturer.id,
    titlePrefix: lecturer.titlePrefix,
    firstName: lecturer.firstName,
    lastName: lecturer.lastName,
  };
}

export function getLecturerValidationError(formState: LecturerFormState) {
  if (!formState.firstName.trim() || !formState.lastName.trim()) {
    return "Imie i nazwisko prowadzacego sa wymagane.";
  }

  return "";
}

export function toCreateLecturerRequest(
  formState: LecturerFormState
): CreateLecturerRequest {
  return {
    titlePrefix: formState.titlePrefix.trim(),
    firstName: formState.firstName.trim(),
    lastName: formState.lastName.trim(),
  };
}

export function toUpdateLecturerRequest(
  formState: LecturerFormState
): UpdateLecturerRequest {
  return {
    id: formState.id!,
    titlePrefix: formState.titlePrefix.trim(),
    firstName: formState.firstName.trim(),
    lastName: formState.lastName.trim(),
  };
}

export function getLecturersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}
