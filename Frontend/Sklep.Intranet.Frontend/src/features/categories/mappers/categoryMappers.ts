import axios from "axios";
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/features/categories/types/category";
import type { CategoryFormState } from "@/features/categories/types/categoryForm";
import { createValidationResult } from "@/utils/validation";

export function toCategoryFormState(category: Category): CategoryFormState {
  return {
    id: category.id,
    name: category.name,
  };
}

export function getCategoryValidationResult(formState: CategoryFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupełnij nazwę kategorii." : null]],
    nameMissing ? ["Nazwa"] : []
  );
}

export function getCategoryValidationError(formState: CategoryFormState) {
  return getCategoryValidationResult(formState).message;
}

export function toCreateCategoryRequest(
  formState: CategoryFormState
): CreateCategoryRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateCategoryRequest(
  formState: CategoryFormState
): UpdateCategoryRequest {
  return {
    id: formState.id!,
    name: formState.name.trim(),
  };
}

export function getCategoriesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}
