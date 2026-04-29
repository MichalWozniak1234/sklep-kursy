import type {
  CourseDeliveryForm,
  CreateCourseDeliveryFormRequest,
  UpdateCourseDeliveryFormRequest,
} from "@/features/course-delivery-forms/types/courseDeliveryForm";
import type { CourseDeliveryFormFormState } from "@/features/course-delivery-forms/types/courseDeliveryFormForm";
import { createValidationResult } from "@/utils/validation";

export function toCourseDeliveryFormFormState(
  courseDeliveryForm: CourseDeliveryForm
): CourseDeliveryFormFormState {
  return {
    id: courseDeliveryForm.id,
    name: courseDeliveryForm.name,
  };
}

export function getCourseDeliveryFormValidationResult(formState: CourseDeliveryFormFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe formy realizacji." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function toCreateCourseDeliveryFormRequest(
  formState: CourseDeliveryFormFormState
): CreateCourseDeliveryFormRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateCourseDeliveryFormRequest(
  formState: CourseDeliveryFormFormState
): UpdateCourseDeliveryFormRequest {
  if (formState.id === null) {
    throw new Error("Course delivery form id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}
