import axios from "axios";
import type {
  CreateSemesterRequest,
  Semester,
  UpdateSemesterRequest,
} from "@/features/semesters/types/semester";
import type { SemesterFormState } from "@/features/semesters/types/semesterForm";
import { createValidationResult } from "@/utils/validation";

export function toSemesterFormState(semester: Semester): SemesterFormState {
  return {
    id: semester.id,
    name: semester.name,
    type: semester.type.toString(),
    academicYearStart: semester.academicYearStart.toString(),
    academicYearEnd: semester.academicYearEnd.toString(),
    startDate: toDateInputValue(semester.startDate),
    endDate: toDateInputValue(semester.endDate),
    enrollmentStartAt: toDateTimeInputValue(semester.enrollmentStartAt),
    enrollmentEndAt: toDateTimeInputValue(semester.enrollmentEndAt),
  };
}

export function getSemesterValidationResult(formState: SemesterFormState) {
  const parsedType = Number(formState.type);
  const parsedAcademicYearStart = Number(formState.academicYearStart);
  const parsedAcademicYearEnd = Number(formState.academicYearEnd);
  const parsedStartDate = new Date(formState.startDate);
  const parsedEndDate = new Date(formState.endDate);
  const parsedEnrollmentStartAt = formState.enrollmentStartAt
    ? new Date(formState.enrollmentStartAt)
    : null;
  const parsedEnrollmentEndAt = formState.enrollmentEndAt
    ? new Date(formState.enrollmentEndAt)
    : null;
  const nameMissing = !formState.name.trim();
  const typeInvalid = ![0, 1].includes(parsedType);
  const academicYearStartInvalid =
    Number.isNaN(parsedAcademicYearStart) || parsedAcademicYearStart < 2000;
  const academicYearEndInvalid =
    Number.isNaN(parsedAcademicYearEnd) || parsedAcademicYearEnd < parsedAcademicYearStart;
  const startDateInvalid = Number.isNaN(parsedStartDate.getTime());
  const endDateInvalid =
    Number.isNaN(parsedEndDate.getTime()) ||
    (!startDateInvalid && parsedEndDate < parsedStartDate);
  const enrollmentStartInvalid =
    parsedEnrollmentStartAt !== null && Number.isNaN(parsedEnrollmentStartAt.getTime());
  const enrollmentEndInvalid =
    parsedEnrollmentEndAt !== null &&
    (Number.isNaN(parsedEnrollmentEndAt.getTime()) ||
      (!enrollmentStartInvalid &&
        parsedEnrollmentStartAt !== null &&
        parsedEnrollmentEndAt < parsedEnrollmentStartAt));

  return createValidationResult(
    [
      ["name", nameMissing ? "Uzupelnij nazwe semestru." : null],
      ["type", typeInvalid ? "Wybierz typ semestru." : null],
      [
        "academicYearStart",
        academicYearStartInvalid ? "Podaj poprawny rok akademicki od." : null,
      ],
      [
        "academicYearEnd",
        academicYearEndInvalid ? "Podaj poprawny rok akademicki do." : null,
      ],
      ["startDate", startDateInvalid ? "Uzupelnij date startu." : null],
      ["endDate", endDateInvalid ? "Uzupelnij poprawna date zakonczenia." : null],
      [
        "enrollmentStartAt",
        enrollmentStartInvalid ? "Podaj poprawny domyslny start zapisow." : null,
      ],
      [
        "enrollmentEndAt",
        enrollmentEndInvalid ? "Podaj poprawny domyslny koniec zapisow." : null,
      ],
    ],
    [
      ...(nameMissing ? ["Nazwa"] : []),
      ...(typeInvalid ? ["Typ"] : []),
      ...(academicYearStartInvalid ? ["Rok akademicki od"] : []),
      ...(academicYearEndInvalid ? ["Rok akademicki do"] : []),
      ...(startDateInvalid ? ["Data startu"] : []),
      ...(endDateInvalid ? ["Data zakonczenia"] : []),
      ...(enrollmentStartInvalid ? ["Domyslny start zapisow"] : []),
      ...(enrollmentEndInvalid ? ["Domyslny koniec zapisow"] : []),
    ]
  );
}

export function getSemesterValidationError(formState: SemesterFormState) {
  return getSemesterValidationResult(formState).message;
}

export function toCreateSemesterRequest(formState: SemesterFormState): CreateSemesterRequest {
  return parseSemesterFormState(formState);
}

export function toUpdateSemesterRequest(formState: SemesterFormState): UpdateSemesterRequest {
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
    enrollmentStartAt: formState.enrollmentStartAt
      ? new Date(formState.enrollmentStartAt).toISOString()
      : null,
    enrollmentEndAt: formState.enrollmentEndAt
      ? new Date(formState.enrollmentEndAt).toISOString()
      : null,
  };
}

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function toDateTimeInputValue(value: string | null) {
  return value ? value.slice(0, 16) : "";
}
