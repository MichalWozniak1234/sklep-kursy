import axios from "axios";
import type {
  CreateDepartmentRequest,
  Department,
  UpdateDepartmentRequest,
} from "@/features/departments/types/department";
import type { DepartmentFormState } from "@/features/departments/types/departmentForm";
import { createValidationResult } from "@/utils/validation";

export function toDepartmentFormState(department: Department): DepartmentFormState {
  return {
    id: department.id,
    name: department.name,
    code: department.code,
  };
}

export function getDepartmentValidationResult(formState: DepartmentFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe dzialu." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getDepartmentsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateDepartmentRequest(formState: DepartmentFormState): CreateDepartmentRequest {
  return {
    name: formState.name.trim(),
    code: formState.code.trim(),
  };
}

export function toUpdateDepartmentRequest(formState: DepartmentFormState): UpdateDepartmentRequest {
  if (formState.id === null) {
    throw new Error("Department id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
    code: formState.code.trim(),
  };
}
