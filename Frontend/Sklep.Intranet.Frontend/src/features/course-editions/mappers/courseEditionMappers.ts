import axios from "axios";
import type {
  CourseEdition,
  CreateCourseEditionRequest,
  UpdateCourseEditionRequest,
} from "@/features/course-editions/types/courseEdition";
import type { CourseEditionFormState } from "@/features/course-editions/types/courseEditionForm";
import { createValidationResult } from "@/utils/validation";

interface ParsedCourseEditionFormState {
  courseId: number;
  semesterId: number;
  editionCode: string;
  isActive: boolean;
  status: number;
  price: number;
  capacity: number;
  enrollmentStartAt: string | null;
  enrollmentEndAt: string | null;
  startDate: string;
  endDate: string;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  isSubsidized: boolean;
  totalDurationMinutes: number;
  lectureDurationMinutes: number;
  exerciseDurationMinutes: number;
  projectDurationMinutes: number;
  defaultLocation: string;
  defaultDeliveryMode: string;
  mainLecturerId: number;
  exerciseLecturerId: number | null;
  projectSupervisorId: number | null;
}

export function toCourseEditionFormState(courseEdition: CourseEdition): CourseEditionFormState {
  return {
    id: courseEdition.id,
    courseId: courseEdition.courseId.toString(),
    semesterId: courseEdition.semesterId.toString(),
    editionCode: courseEdition.editionCode,
    isActive: courseEdition.isActive ? "true" : "false",
    status: courseEdition.status.toString(),
    price: courseEdition.price.toString(),
    capacity: courseEdition.capacity.toString(),
    enrollmentStartAt: toDateTimeLocalValue(courseEdition.enrollmentStartAt),
    enrollmentEndAt: toDateTimeLocalValue(courseEdition.enrollmentEndAt),
    startDate: toDateTimeLocalValue(courseEdition.startDate),
    endDate: toDateTimeLocalValue(courseEdition.endDate),
    isCertified: courseEdition.isCertified ? "true" : "false",
    isTranscriptAvailable: courseEdition.isTranscriptAvailable ? "true" : "false",
    isSubsidized: courseEdition.isSubsidized ? "true" : "false",
    totalDurationHours: toDurationHoursValue(courseEdition.totalDurationMinutes),
    lectureDurationHours: toDurationHoursValue(courseEdition.lectureDurationMinutes),
    exerciseDurationHours: toDurationHoursValue(courseEdition.exerciseDurationMinutes),
    projectDurationHours: toDurationHoursValue(courseEdition.projectDurationMinutes),
    defaultLocation: courseEdition.defaultLocation,
    defaultDeliveryMode: courseEdition.defaultDeliveryMode,
    mainLecturerId: courseEdition.mainLecturerId?.toString() ?? "",
    exerciseLecturerId: courseEdition.exerciseLecturerId?.toString() ?? "",
    projectSupervisorId: courseEdition.projectSupervisorId?.toString() ?? "",
    courseDisplayName: `${courseEdition.courseCode} - ${courseEdition.courseTitle}`,
    semesterName: courseEdition.semesterName,
    mainLecturerFullName: courseEdition.mainLecturerFullName,
    exerciseLecturerFullName: courseEdition.exerciseLecturerFullName,
    projectSupervisorFullName: courseEdition.projectSupervisorFullName,
    meetingCount: courseEdition.meetingCount.toString(),
    orderItemCount: courseEdition.orderItemCount.toString(),
    enrollmentCount: courseEdition.enrollmentCount.toString(),
  };
}

export function getCourseEditionValidationResult(formState: CourseEditionFormState) {
  const parsedCourseId = Number(formState.courseId);
  const parsedSemesterId = Number(formState.semesterId);
  const parsedStatus = Number(formState.status);
  const parsedPrice = Number(formState.price);
  const parsedCapacity = Number(formState.capacity);
  const parsedMainLecturerId = Number(formState.mainLecturerId);
  const durationValues = [
    formState.totalDurationHours,
    formState.lectureDurationHours,
    formState.exerciseDurationHours,
    formState.projectDurationHours,
  ];
  const hasEmptyDuration = durationValues.some((value) => !value.trim());
  const hasInvalidDuration = durationValues.some((value) => {
    if (!value.trim()) {
      return false;
    }

    const parsedValue = Number(value.trim().replace(",", "."));
    return !Number.isFinite(parsedValue) || parsedValue < 0;
  });

  let durationsMismatch = false;
  if (!hasEmptyDuration && !hasInvalidDuration) {
    const parsedTotalDuration = parseDurationHours(formState.totalDurationHours);
    const parsedLectureDuration = parseDurationHours(formState.lectureDurationHours);
    const parsedExerciseDuration = parseDurationHours(formState.exerciseDurationHours);
    const parsedProjectDuration = parseDurationHours(formState.projectDurationHours);

    durationsMismatch =
      parsedTotalDuration !==
      parsedLectureDuration + parsedExerciseDuration + parsedProjectDuration;
  }

  return createValidationResult(
    [
      ["courseId", Number.isNaN(parsedCourseId) || parsedCourseId <= 0 ? "Wybierz kurs." : null],
      ["semesterId", Number.isNaN(parsedSemesterId) || parsedSemesterId <= 0 ? "Wybierz semestr." : null],
      ["editionCode", !formState.editionCode.trim() ? "Uzupełnij kod wydania." : null],
      ["status", Number.isNaN(parsedStatus) ? "Wybierz status wydania." : null],
      ["price", Number.isNaN(parsedPrice) || parsedPrice < 0 ? "Podaj poprawną cenę." : null],
      ["capacity", Number.isNaN(parsedCapacity) || parsedCapacity <= 0 ? "Podaj poprawny limit miejsc." : null],
      ["startDate", !formState.startDate ? "Uzupełnij datę startu." : null],
      ["endDate", !formState.endDate ? "Uzupełnij datę zakończenia." : null],
      [
        "mainLecturerId",
        Number.isNaN(parsedMainLecturerId) || parsedMainLecturerId <= 0
          ? "Wybierz głównego prowadzącego."
          : null,
      ],
      [
        "totalDurationHours",
        hasEmptyDuration
          ? "Uzupełnij łączny czas trwania."
          : hasInvalidDuration || durationsMismatch
            ? "Popraw łączny czas trwania."
            : null,
      ],
      [
        "lectureDurationHours",
        hasEmptyDuration
          ? "Uzupełnij czas wykładów."
          : hasInvalidDuration || durationsMismatch
            ? "Popraw czas wykładów."
            : null,
      ],
      [
        "exerciseDurationHours",
        hasEmptyDuration
          ? "Uzupełnij czas ćwiczeń."
          : hasInvalidDuration || durationsMismatch
            ? "Popraw czas ćwiczeń."
            : null,
      ],
      [
        "projectDurationHours",
        hasEmptyDuration
          ? "Uzupełnij czas projektu."
          : hasInvalidDuration || durationsMismatch
            ? "Popraw czas projektu."
            : null,
      ],
    ],
    [
      ...(Number.isNaN(parsedCourseId) || parsedCourseId <= 0 ? ["Kurs"] : []),
      ...(Number.isNaN(parsedSemesterId) || parsedSemesterId <= 0 ? ["Semestr"] : []),
      ...(!formState.editionCode.trim() ? ["Kod wydania"] : []),
      ...(Number.isNaN(parsedStatus) ? ["Status"] : []),
      ...(Number.isNaN(parsedPrice) || parsedPrice < 0 ? ["Cena"] : []),
      ...(Number.isNaN(parsedCapacity) || parsedCapacity <= 0 ? ["Limit miejsc"] : []),
      ...(!formState.startDate ? ["Data startu"] : []),
      ...(!formState.endDate ? ["Data zakończenia"] : []),
      ...(Number.isNaN(parsedMainLecturerId) || parsedMainLecturerId <= 0
        ? ["Główny prowadzący"]
        : []),
      ...(hasEmptyDuration || hasInvalidDuration || durationsMismatch
        ? ["Łączny czas", "Wykłady", "Ćwiczenia", "Projekt"]
        : []),
    ]
  );
}

export function getCourseEditionValidationError(formState: CourseEditionFormState) {
  return getCourseEditionValidationResult(formState).message;
}

export function toCreateCourseEditionRequest(
  formState: CourseEditionFormState
): CreateCourseEditionRequest {
  return parseCourseEditionFormState(formState);
}

export function toUpdateCourseEditionRequest(
  formState: CourseEditionFormState
): UpdateCourseEditionRequest {
  if (formState.id === null) {
    throw new Error("Course edition id is required for update.");
  }

  return {
    id: formState.id,
    ...parseCourseEditionFormState(formState),
  };
}

export function getCourseEditionsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

function parseCourseEditionFormState(
  formState: CourseEditionFormState
): ParsedCourseEditionFormState {
  const parsedCourseId = Number(formState.courseId);
  const parsedSemesterId = Number(formState.semesterId);
  const parsedStatus = Number(formState.status);
  const parsedPrice = Number(formState.price);
  const parsedCapacity = Number(formState.capacity);
  const parsedTotalDuration = parseDurationHours(formState.totalDurationHours);
  const parsedLectureDuration = parseDurationHours(formState.lectureDurationHours);
  const parsedExerciseDuration = parseDurationHours(formState.exerciseDurationHours);
  const parsedProjectDuration = parseDurationHours(formState.projectDurationHours);
  const parsedMainLecturerId = Number(formState.mainLecturerId);
  const parsedExerciseLecturerId = parseOptionalNumber(formState.exerciseLecturerId);
  const parsedProjectSupervisorId = parseOptionalNumber(formState.projectSupervisorId);

  if (Number.isNaN(parsedCourseId) || parsedCourseId <= 0) {
    throw new Error("Kurs jest wymagany.");
  }

  if (Number.isNaN(parsedSemesterId) || parsedSemesterId <= 0) {
    throw new Error("Semestr jest wymagany.");
  }

  if (!formState.editionCode.trim()) {
    throw new Error("Kod wydania kursu jest wymagany.");
  }

  if (Number.isNaN(parsedStatus)) {
    throw new Error("Status wydania kursu jest wymagany.");
  }

  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    throw new Error("Cena wydania kursu nie może być ujemna.");
  }

  if (Number.isNaN(parsedCapacity) || parsedCapacity <= 0) {
    throw new Error("Limit miejsc musi być większy od zera.");
  }

  if (!formState.startDate || !formState.endDate) {
    throw new Error("Daty rozpoczęcia i zakończenia są wymagane.");
  }

  if (Number.isNaN(parsedMainLecturerId) || parsedMainLecturerId <= 0) {
    throw new Error("Główny prowadzący jest wymagany.");
  }

  if (
    parsedTotalDuration !==
    parsedLectureDuration + parsedExerciseDuration + parsedProjectDuration
  ) {
    throw new Error(
      "Łączny czas musi być równy sumie wykładów, ćwiczeń i projektu."
    );
  }

  return {
    courseId: parsedCourseId,
    semesterId: parsedSemesterId,
    editionCode: formState.editionCode.trim(),
    isActive: formState.isActive === "true",
    status: parsedStatus,
    price: parsedPrice,
    capacity: parsedCapacity,
    enrollmentStartAt: toIsoDateTimeOrNull(formState.enrollmentStartAt),
    enrollmentEndAt: toIsoDateTimeOrNull(formState.enrollmentEndAt),
    startDate: toIsoDateTime(formState.startDate),
    endDate: toIsoDateTime(formState.endDate),
    isCertified: formState.isCertified === "true",
    isTranscriptAvailable: formState.isTranscriptAvailable === "true",
    isSubsidized: formState.isSubsidized === "true",
    totalDurationMinutes: parsedTotalDuration,
    lectureDurationMinutes: parsedLectureDuration,
    exerciseDurationMinutes: parsedExerciseDuration,
    projectDurationMinutes: parsedProjectDuration,
    defaultLocation: formState.defaultLocation.trim(),
    defaultDeliveryMode: formState.defaultDeliveryMode.trim(),
    mainLecturerId: parsedMainLecturerId,
    exerciseLecturerId: parsedExerciseLecturerId,
    projectSupervisorId: parsedProjectSupervisorId,
  };
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) || parsedValue <= 0 ? null : parsedValue;
}

function toDateTimeLocalValue(value: string | null) {
  return value ? value.slice(0, 16) : "";
}

function parseDurationHours(value: string) {
  const normalizedValue = value.trim().replace(",", ".");

  if (!normalizedValue) {
    throw new Error("Uzupełnij poprawnie czasy trwania w godzinach.");
  }

  const parsedHours = Number(normalizedValue);

  if (!Number.isFinite(parsedHours) || parsedHours < 0) {
    throw new Error("Czasy trwania nie mogą być ujemne.");
  }

  return Math.round(parsedHours * 60);
}

function toDurationHoursValue(minutes: number) {
  const hours = minutes / 60;
  return hours.toFixed(2).replace(/\.?0+$/, "");
}

function toIsoDateTime(value: string) {
  return new Date(value).toISOString();
}

function toIsoDateTimeOrNull(value: string) {
  return value ? new Date(value).toISOString() : null;
}
