import axios from "axios";
import type {
  Specialization,
  CreateSpecializationRequest,
  UpdateSpecializationRequest,
} from "@/features/specializations/types/specialization";
import type { SpecializationFormState } from "@/features/specializations/types/specializationForm";
import { createValidationResult } from "@/utils/validation";

export function toSpecializationFormState(specialization: Specialization): SpecializationFormState {
  return {
    id: specialization.id,
    name: specialization.name,
  };
}

export function getSpecializationValidationResult(formState: SpecializationFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe specjalności." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getSpecializationsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateSpecializationRequest(
  formState: SpecializationFormState
): CreateSpecializationRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateSpecializationRequest(
  formState: SpecializationFormState
): UpdateSpecializationRequest {
  if (formState.id === null) {
    throw new Error("Delivery mode id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
