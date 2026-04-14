import axios from "axios";
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/features/categories/types/category";
import type { CategoryFormState } from "@/features/categories/types/categoryForm";

export function toCategoryFormState(category: Category): CategoryFormState {
  return {
    id: category.id,
    name: category.name,
  };
}

export function getCategoryValidationError(formState: CategoryFormState) {
  if (!formState.name.trim()) {
    return "Nazwa kategorii jest wymagana.";
  }

  return "";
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
