import axios from "axios";
import type {
  University,
  CreateUniversityRequest,
  UpdateUniversityRequest,
} from "@/features/universities/types/university";
import type { UniversityFormState } from "@/features/universities/types/universityForm";
import { createValidationResult } from "@/utils/validation";

export function toUniversityFormState(university: University): UniversityFormState {
  return {
    id: university.id,
    name: university.name,
  };
}

export function getUniversityValidationResult(formState: UniversityFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe uczelni." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getuniversitiesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateUniversityRequest(
  formState: UniversityFormState
): CreateUniversityRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateUniversityRequest(
  formState: UniversityFormState
): UpdateUniversityRequest {
  if (formState.id === null) {
    throw new Error("Delivery mode id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
