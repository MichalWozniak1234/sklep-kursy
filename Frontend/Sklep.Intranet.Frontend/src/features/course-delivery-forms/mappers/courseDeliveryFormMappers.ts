import axios from "axios";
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
    hourlyRate: courseDeliveryForm.hourlyRate.toString(),
  };
}

export function getCourseDeliveryFormValidationResult(formState: CourseDeliveryFormFormState) {
  const nameMissing = !formState.name.trim();
  const parsedHourlyRate = Number(formState.hourlyRate);
  const hourlyRateInvalid = Number.isNaN(parsedHourlyRate) || parsedHourlyRate < 0;

  return createValidationResult(
    [
      ["name", nameMissing ? "Uzupelnij nazwe formy realizacji." : null],
      ["hourlyRate", hourlyRateInvalid ? "Podaj poprawna stawke godzinowa." : null],
    ],
    [...(nameMissing ? ["Nazwa"] : []), ...(hourlyRateInvalid ? ["Stawka godzinowa"] : [])]
  );
}

export function getCourseDeliveryFormsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateCourseDeliveryFormRequest(
  formState: CourseDeliveryFormFormState
): CreateCourseDeliveryFormRequest {
  return {
    name: formState.name.trim(),
    hourlyRate: Number(formState.hourlyRate),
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
    hourlyRate: Number(formState.hourlyRate),
  };
}
