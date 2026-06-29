import axios from "axios";
import type {
  StudyLanguage,
  CreateStudyLanguageRequest,
  UpdateStudyLanguageRequest,
} from "@/features/study-languages/types/studyLanguage";
import type { StudyLanguageFormState } from "@/features/study-languages/types/studyLanguageForm";
import { createValidationResult } from "@/utils/validation";

export function toStudyLanguageFormState(studyLanguage: StudyLanguage): StudyLanguageFormState {
  return {
    id: studyLanguage.id,
    name: studyLanguage.name,
  };
}

export function getStudyLanguageValidationResult(formState: StudyLanguageFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe języka." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getStudyLanguagesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateStudyLanguageRequest(
  formState: StudyLanguageFormState
): CreateStudyLanguageRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateStudyLanguageRequest(
  formState: StudyLanguageFormState
): UpdateStudyLanguageRequest {
  if (formState.id === null) {
    throw new Error("Delivery mode id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
