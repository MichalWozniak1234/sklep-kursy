import type {
  Course,
  CreateCourseRequest,
  UpdateCourseRequest,
} from "@/features/courses/types/course";
import type { CourseFormState } from "@/features/courses/types/courseForm";
import { createValidationResult } from "@/utils/validation";

interface ParsedCourseFormState {
  categoryId: number;
  code: string;
  description: string;
  isPromoted: boolean;
  title: string;
}

export function toCourseFormState(course: Course): CourseFormState {
  return {
    id: course.id,
    code: course.code,
    title: course.title,
    description: course.description,
    isPromoted: course.isPromoted ? "true" : "false",
    categoryId: course.categoryId.toString(),
    categoryName: course.categoryName,
    editionCount: course.editionCount.toString(),
    activeEditionCount: course.activeEditionCount.toString(),
  };
}

export function getCourseValidationResult(formState: CourseFormState) {
  const parsedCategoryId = Number(formState.categoryId);
  const codeMissing = !formState.code.trim();
  const titleMissing = !formState.title.trim();
  const categoryInvalid = Number.isNaN(parsedCategoryId) || parsedCategoryId <= 0;

  return createValidationResult(
    [
      ["code", codeMissing ? "Uzupełnij kod kursu." : null],
      ["title", titleMissing ? "Uzupełnij nazwę kursu." : null],
      ["categoryId", categoryInvalid ? "Wybierz kategorię kursu." : null],
    ],
    [
      ...(codeMissing ? ["Kod"] : []),
      ...(titleMissing ? ["Nazwa"] : []),
      ...(categoryInvalid ? ["Kategoria"] : []),
    ]
  );
}

export function getCourseValidationError(formState: CourseFormState) {
  return getCourseValidationResult(formState).message;
}

export function toCreateCourseRequest(
  formState: CourseFormState
): CreateCourseRequest {
  return parseCourseFormState(formState);
}

export function toUpdateCourseRequest(
  formState: CourseFormState
): UpdateCourseRequest {
  if (formState.id === null) {
    throw new Error("Course id is required for update.");
  }

  return {
    id: formState.id,
    ...parseCourseFormState(formState),
  };
}

function parseCourseFormState(formState: CourseFormState): ParsedCourseFormState {
  const parsedCategoryId = Number(formState.categoryId);

  if (
    !formState.code.trim() ||
    !formState.title.trim() ||
    Number.isNaN(parsedCategoryId) ||
    parsedCategoryId <= 0
  ) {
    throw new Error(
      "Course form state is invalid and cannot be converted into a request."
    );
  }

  return {
    code: formState.code.trim(),
    title: formState.title.trim(),
    description: formState.description.trim(),
    isPromoted: formState.isPromoted === "true",
    categoryId: parsedCategoryId,
  };
}
