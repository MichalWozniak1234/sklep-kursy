import axios from "axios";
import type {
  CreateLecturerTitleRequest,
  LecturerTitle,
  UpdateLecturerTitleRequest,
} from "@/features/lecturer-titles/types/lecturerTitle";
import type { LecturerTitleFormState } from "@/features/lecturer-titles/types/lecturerTitleForm";
import { createValidationResult } from "@/utils/validation";

export function toLecturerTitleFormState(lecturerTitle: LecturerTitle): LecturerTitleFormState {
  return {
    id: lecturerTitle.id,
    name: lecturerTitle.name,
  };
}

export function getLecturerTitleValidationResult(formState: LecturerTitleFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe tytulu prowadzacego." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getLecturerTitlesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateLecturerTitleRequest(
  formState: LecturerTitleFormState
): CreateLecturerTitleRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateLecturerTitleRequest(
  formState: LecturerTitleFormState
): UpdateLecturerTitleRequest {
  if (formState.id === null) {
    throw new Error("Lecturer title id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
