import axios from "axios";
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/features/categories/types/category";
import type { CategoryFormState } from "@/features/categories/types/categoryForm";
import { categoryIconOptions } from "@/features/categories/types/categoryForm";
import { createValidationResult } from "@/utils/validation";

const allowedIcons = new Set<string>(categoryIconOptions.map((option) => option.value));

export function toCategoryFormState(category: Category): CategoryFormState {
  return {
    id: category.id,
    name: category.name,
    icon: category.icon || "bi-tag",
    isVisibleOnPortal: category.isVisibleOnPortal ? "true" : "false",
  };
}

export function getCategoryValidationResult(formState: CategoryFormState) {
  const nameMissing = !formState.name.trim();
  const iconInvalid = !allowedIcons.has(formState.icon);

  return createValidationResult(
    [
      ["name", nameMissing ? "Uzupelnij nazwe kategorii." : null],
      ["icon", iconInvalid ? "Wybierz poprawna ikone." : null],
    ],
    [
      ...(nameMissing ? ["Nazwa"] : []),
      ...(iconInvalid ? ["Ikona"] : []),
    ]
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
    icon: formState.icon,
    isVisibleOnPortal: formState.isVisibleOnPortal === "true",
  };
}

export function toUpdateCategoryRequest(
  formState: CategoryFormState
): UpdateCategoryRequest {
  return {
    id: formState.id!,
    name: formState.name.trim(),
    icon: formState.icon,
    isVisibleOnPortal: formState.isVisibleOnPortal === "true",
  };
}

export function getCategoriesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}
