import axios from "axios";
import type {
  CreateSemesterRequest,
  Semester,
  UpdateSemesterRequest,
} from "@/features/semesters/types/semester";
import type { SemesterFormState } from "@/features/semesters/types/semesterForm";

export function toSemesterFormState(semester: Semester): SemesterFormState {
  return {
    id: semester.id,
    name: semester.name,
    type: semester.type.toString(),
    academicYearStart: semester.academicYearStart.toString(),
    academicYearEnd: semester.academicYearEnd.toString(),
    startDate: toDateInputValue(semester.startDate),
    endDate: toDateInputValue(semester.endDate),
  };
}

export function getSemesterValidationError(formState: SemesterFormState) {
  try {
    parseSemesterFormState(formState);
    return "";
  } catch (error) {
    return error instanceof Error
      ? error.message
      : "Uzupelnij poprawnie wszystkie pola semestru.";
  }
}

export function toCreateSemesterRequest(
  formState: SemesterFormState
): CreateSemesterRequest {
  return parseSemesterFormState(formState);
}

export function toUpdateSemesterRequest(
  formState: SemesterFormState
): UpdateSemesterRequest {
  return {
    id: formState.id!,
    ...parseSemesterFormState(formState),
  };
}

export function getSemestersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

function parseSemesterFormState(formState: SemesterFormState): CreateSemesterRequest {
  const parsedType = Number(formState.type);
  const parsedAcademicYearStart = Number(formState.academicYearStart);
  const parsedAcademicYearEnd = Number(formState.academicYearEnd);
  const parsedStartDate = new Date(formState.startDate);
  const parsedEndDate = new Date(formState.endDate);

  if (!formState.name.trim()) {
    throw new Error("Nazwa semestru jest wymagana.");
  }

  if (![0, 1].includes(parsedType)) {
    throw new Error("Typ semestru jest wymagany.");
  }

  if (
    Number.isNaN(parsedAcademicYearStart) ||
    Number.isNaN(parsedAcademicYearEnd) ||
    parsedAcademicYearStart < 2000 ||
    parsedAcademicYearEnd < parsedAcademicYearStart
  ) {
    throw new Error("Podaj poprawny rok akademicki.");
  }

  if (
    Number.isNaN(parsedStartDate.getTime()) ||
    Number.isNaN(parsedEndDate.getTime()) ||
    parsedEndDate < parsedStartDate
  ) {
    throw new Error("Zakres dat semestru jest niepoprawny.");
  }

  return {
    name: formState.name.trim(),
    type: parsedType,
    academicYearStart: parsedAcademicYearStart,
    academicYearEnd: parsedAcademicYearEnd,
    startDate: formState.startDate,
    endDate: formState.endDate,
  };
}

function toDateInputValue(value: string) {
  return value ? value.slice(0, 10) : "";
}
