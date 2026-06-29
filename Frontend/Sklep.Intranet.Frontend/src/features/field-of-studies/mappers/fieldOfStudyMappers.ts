import axios from "axios";
import type {
  FieldOfStudy,
  CreateFieldOfStudyRequest,
  UpdateFieldOfStudyRequest,
} from "@/features/field-of-studies/types/fieldOfStudy";
import type { FieldOfStudyFormState } from "@/features/field-of-studies/types/fieldOfStudyForm";
import { createValidationResult } from "@/utils/validation";

export function toFieldOfStudyFormState(fieldOfStudy: FieldOfStudy): FieldOfStudyFormState {
  return {
    id: fieldOfStudy.id,
    name: fieldOfStudy.name,
  };
}

export function getFieldOfStudyValidationResult(formState: FieldOfStudyFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe kierunku." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getFieldOfStudysApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateFieldOfStudyRequest(
  formState: FieldOfStudyFormState
): CreateFieldOfStudyRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateFieldOfStudyRequest(
  formState: FieldOfStudyFormState
): UpdateFieldOfStudyRequest {
  if (formState.id === null) {
    throw new Error("Delivery mode id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
