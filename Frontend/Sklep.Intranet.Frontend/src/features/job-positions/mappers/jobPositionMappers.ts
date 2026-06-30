import axios from "axios";
import type {
  CreateJobPositionRequest,
  JobPosition,
  UpdateJobPositionRequest,
} from "@/features/job-positions/types/jobPosition";
import type { JobPositionFormState } from "@/features/job-positions/types/jobPositionForm";
import { createValidationResult } from "@/utils/validation";

export function toJobPositionFormState(jobPosition: JobPosition): JobPositionFormState {
  return {
    id: jobPosition.id,
    name: jobPosition.name,
    code: jobPosition.code,
  };
}

export function getJobPositionValidationResult(formState: JobPositionFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe funkcji." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getJobPositionsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateJobPositionRequest(formState: JobPositionFormState): CreateJobPositionRequest {
  return {
    name: formState.name.trim(),
    code: formState.code.trim(),
  };
}

export function toUpdateJobPositionRequest(formState: JobPositionFormState): UpdateJobPositionRequest {
  if (formState.id === null) {
    throw new Error("JobPosition id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
    code: formState.code.trim(),
  };
}
