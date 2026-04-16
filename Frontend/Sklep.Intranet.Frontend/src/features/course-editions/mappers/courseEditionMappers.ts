import axios from "axios";
import type {
  CourseEdition,
  CreateCourseEditionRequest,
  UpdateCourseEditionRequest,
} from "@/features/course-editions/types/courseEdition";
import type { CourseEditionFormState } from "@/features/course-editions/types/courseEditionForm";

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
    totalDurationMinutes: courseEdition.totalDurationMinutes.toString(),
    lectureDurationMinutes: courseEdition.lectureDurationMinutes.toString(),
    exerciseDurationMinutes: courseEdition.exerciseDurationMinutes.toString(),
    projectDurationMinutes: courseEdition.projectDurationMinutes.toString(),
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

export function getCourseEditionValidationError(formState: CourseEditionFormState) {
  try {
    parseCourseEditionFormState(formState);
    return "";
  } catch {
    return "Uzupelnij poprawnie kurs, semestr, kod wydania, prowadzacego i podstawowe daty.";
  }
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
  const parsedTotalDuration = Number(formState.totalDurationMinutes);
  const parsedLectureDuration = Number(formState.lectureDurationMinutes);
  const parsedExerciseDuration = Number(formState.exerciseDurationMinutes);
  const parsedProjectDuration = Number(formState.projectDurationMinutes);
  const parsedMainLecturerId = Number(formState.mainLecturerId);
  const parsedExerciseLecturerId = parseOptionalNumber(formState.exerciseLecturerId);
  const parsedProjectSupervisorId = parseOptionalNumber(formState.projectSupervisorId);

  if (
    Number.isNaN(parsedCourseId) ||
    parsedCourseId <= 0 ||
    Number.isNaN(parsedSemesterId) ||
    parsedSemesterId <= 0 ||
    !formState.editionCode.trim() ||
    Number.isNaN(parsedStatus) ||
    Number.isNaN(parsedPrice) ||
    parsedPrice < 0 ||
    Number.isNaN(parsedCapacity) ||
    parsedCapacity <= 0 ||
    !formState.startDate ||
    !formState.endDate ||
    Number.isNaN(parsedTotalDuration) ||
    parsedTotalDuration < 0 ||
    Number.isNaN(parsedLectureDuration) ||
    parsedLectureDuration < 0 ||
    Number.isNaN(parsedExerciseDuration) ||
    parsedExerciseDuration < 0 ||
    Number.isNaN(parsedProjectDuration) ||
    parsedProjectDuration < 0 ||
    Number.isNaN(parsedMainLecturerId) ||
    parsedMainLecturerId <= 0
  ) {
    throw new Error("Course edition form state is invalid.");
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

function toIsoDateTime(value: string) {
  return new Date(value).toISOString();
}

function toIsoDateTimeOrNull(value: string) {
  return value ? new Date(value).toISOString() : null;
}
