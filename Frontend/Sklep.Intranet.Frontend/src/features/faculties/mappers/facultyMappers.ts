import axios from "axios";
import type {
  Faculty,
  CreateFacultyRequest,
  UpdateFacultyRequest,
} from "@/features/faculties/types/faculty";
import type { FacultyFormState } from "@/features/faculties/types/facultyForm";
import { createValidationResult } from "@/utils/validation";

export function toFacultyFormState(faculty: Faculty): FacultyFormState {
  return {
    id: faculty.id,
    name: faculty.name,
  };
}

export function getFacultyValidationResult(formState: FacultyFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe wydziału." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getFacultysApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateFacultyRequest(
  formState: FacultyFormState
): CreateFacultyRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateFacultyRequest(
  formState: FacultyFormState
): UpdateFacultyRequest {
  if (formState.id === null) {
    throw new Error("Delivery mode id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
