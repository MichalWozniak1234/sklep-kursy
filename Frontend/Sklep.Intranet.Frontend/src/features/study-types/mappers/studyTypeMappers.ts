import axios from "axios";
import type {
  StudyType,
  CreateStudyTypeRequest,
  UpdateStudyTypeRequest,
} from "@/features/study-types/types/studyType";
import type { StudyTypeFormState } from "@/features/study-types/types/studyTypeForm";
import { createValidationResult } from "@/utils/validation";

export function toStudyTypeFormState(studyType: StudyType): StudyTypeFormState {
  return {
    id: studyType.id,
    name: studyType.name,
  };
}

export function getStudyTypeValidationResult(formState: StudyTypeFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe rodzaju studiów." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getStudyTypesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateStudyTypeRequest(formState: StudyTypeFormState): CreateStudyTypeRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateStudyTypeRequest(formState: StudyTypeFormState): UpdateStudyTypeRequest {
  if (formState.id === null) {
    throw new Error("Study type id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
