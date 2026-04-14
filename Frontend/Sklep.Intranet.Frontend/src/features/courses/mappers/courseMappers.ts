import type {
  Course,
  CreateCourseRequest,
  UpdateCourseRequest,
} from "@/features/courses/types/course";
import type { CourseFormState } from "@/features/courses/types/courseForm";

interface ParsedCourseFormState {
  categoryId: number;
  code: string;
  description: string;
  lecturerId: number;
  price: number;
  title: string;
}

export function toCourseFormState(course: Course): CourseFormState {
  return {
    id: course.id,
    code: course.code,
    title: course.title,
    description: course.description,
    price: course.price.toString(),
    categoryId: course.categoryId.toString(),
    lecturerId: course.lecturerId.toString(),
    categoryName: course.categoryName,
    lecturerFullName: course.lecturerFullName,
  };
}

export function getCourseValidationError(formState: CourseFormState) {
  try {
    parseCourseFormState(formState);
    return null;
  } catch {
    return "Uzupelnij poprawnie kod, tytul, cene, kategorie i prowadzacego.";
  }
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
  const parsedPrice = Number(formState.price);
  const parsedCategoryId = Number(formState.categoryId);
  const parsedLecturerId = Number(formState.lecturerId);

  if (
    !formState.code.trim() ||
    !formState.title.trim() ||
    Number.isNaN(parsedPrice) ||
    parsedPrice <= 0 ||
    Number.isNaN(parsedCategoryId) ||
    parsedCategoryId <= 0 ||
    Number.isNaN(parsedLecturerId) ||
    parsedLecturerId <= 0
  ) {
    throw new Error(
      "Course form state is invalid and cannot be converted into a request."
    );
  }

  return {
    code: formState.code.trim(),
    title: formState.title.trim(),
    description: formState.description.trim(),
    price: parsedPrice,
    categoryId: parsedCategoryId,
    lecturerId: parsedLecturerId,
  };
}
