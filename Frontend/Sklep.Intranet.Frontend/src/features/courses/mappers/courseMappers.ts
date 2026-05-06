import axios from "axios";
import type {
  Course,
  CourseListItem,
  CreateCourseDeliveryRequest,
  CreateCourseRequest,
  UpdateCourseRequest,
} from "@/features/courses/types/course";
import type {
  CourseDeliveryFormState,
  CourseFormState,
} from "@/features/courses/types/courseForm";
import type { SubjectDelivery } from "@/features/subjects/types/subject";
import { createValidationResult } from "@/utils/validation";

type CourseField =
  | "subjectId"
  | "semesterId"
  | "mainLecturerId"
  | "code"
  | "price"
  | "capacity"
  | "status"
  | "startDate"
  | "endDate"
  | "deliveries";

export function createCourseDeliveryStateFromSubjectDelivery(
  delivery: SubjectDelivery,
  sortOrder = delivery.sortOrder
): CourseDeliveryFormState {
  return {
    id: null,
    subjectDeliveryId: delivery.id.toString(),
    courseDeliveryFormId: delivery.courseDeliveryFormId.toString(),
    lecturers: [{ lecturerId: "", lecturerFullName: "" }],
    durationHours: formatDurationHours(delivery.durationMinutes),
    sortOrder,
    courseDeliveryFormName: delivery.courseDeliveryFormName,
  };
}

export function toCourseFormState(course: Course): CourseFormState {
  return {
    id: course.id,
    subjectId: course.subjectId.toString(),
    semesterId: course.semesterId.toString(),
    mainLecturerId: course.mainLecturerId?.toString() ?? "",
    code: course.code,
    isActive: course.isActive ? "true" : "false",
    status: course.status.toString(),
    isPromoted: course.isPromoted ? "true" : "false",
    suggestedPrice: "0",
    price: course.price.toString(),
    isPriceManuallyChanged: false,
    capacity: course.capacity.toString(),
    enrollmentStartAt: toDateTimeInputValue(course.enrollmentStartAt),
    enrollmentEndAt: toDateTimeInputValue(course.enrollmentEndAt),
    isEnrollmentStartManuallyChanged: false,
    isEnrollmentEndManuallyChanged: false,
    startDate: toDateInputValue(course.startDate),
    endDate: toDateInputValue(course.endDate),
    isCertified: course.isCertified ? "true" : "false",
    isTranscriptAvailable: course.isTranscriptAvailable ? "true" : "false",
    isSubsidized: course.isSubsidized ? "true" : "false",
    totalDurationHours: formatDurationHours(course.totalDurationMinutes),
    defaultLocation: course.defaultLocation,
    defaultDeliveryMode: course.defaultDeliveryMode,
    deliveries: course.deliveries.map((delivery) => ({
      id: delivery.id,
      subjectDeliveryId: delivery.subjectDeliveryId.toString(),
      courseDeliveryFormId: delivery.courseDeliveryFormId.toString(),
      lecturers:
        delivery.lecturers.length > 0
          ? delivery.lecturers
              .sort((left, right) => left.sortOrder - right.sortOrder)
              .map((lecturer) => ({
                lecturerId: lecturer.lecturerId.toString(),
                lecturerFullName: lecturer.lecturerFullName,
              }))
          : [{ lecturerId: "", lecturerFullName: "" }],
      durationHours: formatDurationHours(delivery.durationMinutes),
      sortOrder: delivery.sortOrder,
      courseDeliveryFormName: delivery.courseDeliveryFormName,
    })),
    subjectDisplayName: `${course.subjectCode} - ${course.subjectTitle}`,
    semesterName: course.semesterName,
    mainLecturerFullName: course.mainLecturerFullName,
    meetingCount: course.meetingCount.toString(),
    orderItemCount: course.orderItemCount.toString(),
    enrollmentCount: course.enrollmentCount.toString(),
  };
}

export function getCourseValidationResult(formState: CourseFormState) {
  const parsedSubjectId = Number(formState.subjectId);
  const parsedSemesterId = Number(formState.semesterId);
  const parsedMainLecturerId = formState.mainLecturerId ? Number(formState.mainLecturerId) : null;
  const parsedStatus = Number(formState.status);
  const parsedPrice = Number(formState.price);
  const parsedCapacity = Number(formState.capacity);
  const parsedStartDate = new Date(formState.startDate);
  const parsedEndDate = new Date(formState.endDate);
  const parsedEnrollmentStartAt = formState.enrollmentStartAt
    ? new Date(formState.enrollmentStartAt)
    : null;
  const parsedEnrollmentEndAt = formState.enrollmentEndAt
    ? new Date(formState.enrollmentEndAt)
    : null;
  const deliveries = parseCourseDeliveries(formState.deliveries);
  const selectedSubjectDeliveryIds = new Set<number>();
  const hasDuplicateDeliveries = deliveries.some((delivery) => {
    if (selectedSubjectDeliveryIds.has(delivery.subjectDeliveryId)) {
      return true;
    }

    selectedSubjectDeliveryIds.add(delivery.subjectDeliveryId);
    return false;
  });

  const subjectInvalid = Number.isNaN(parsedSubjectId) || parsedSubjectId <= 0;
  const semesterInvalid = Number.isNaN(parsedSemesterId) || parsedSemesterId <= 0;
  const mainLecturerInvalid =
    parsedMainLecturerId === null ||
    Number.isNaN(parsedMainLecturerId) ||
    parsedMainLecturerId <= 0;
  const codeMissing = !formState.code.trim();
  const statusInvalid = Number.isNaN(parsedStatus) || parsedStatus < 0;
  const priceInvalid = Number.isNaN(parsedPrice) || parsedPrice < 0;
  const capacityInvalid = Number.isNaN(parsedCapacity) || parsedCapacity <= 0;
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
  const deliveriesInvalid =
    deliveries.length === 0 ||
    deliveries.some(
      (delivery) =>
        Number.isNaN(delivery.subjectDeliveryId) ||
        delivery.subjectDeliveryId <= 0 ||
        delivery.lecturers.length === 0 ||
        delivery.lecturers.some(
          (lecturer) =>
            Number.isNaN(lecturer.lecturerId) ||
            lecturer.lecturerId <= 0
        ) ||
        new Set(delivery.lecturers.map((lecturer) => lecturer.lecturerId)).size !==
          delivery.lecturers.length
    ) ||
    hasDuplicateDeliveries;

  return createValidationResult<CourseField>(
    [
      ["subjectId", subjectInvalid ? "Wybierz przedmiot." : null],
      ["semesterId", semesterInvalid ? "Wybierz semestr." : null],
      ["mainLecturerId", mainLecturerInvalid ? "Wybierz prowadzacego glownego." : null],
      ["code", codeMissing ? "Uzupelnij kod kursu." : null],
      ["status", statusInvalid ? "Wybierz poprawny status kursu." : null],
      ["price", priceInvalid ? "Podaj poprawna cene." : null],
      ["capacity", capacityInvalid ? "Podaj poprawny limit miejsc." : null],
      ["startDate", startDateInvalid ? "Uzupelnij date rozpoczecia." : null],
      ["endDate", endDateInvalid ? "Uzupelnij poprawna date zakonczenia." : null],
      [
        "deliveries",
        deliveriesInvalid
          ? "Kazda forma realizacji musi miec przypisanego prowadzacego."
          : null,
      ],
    ],
    [
      ...(enrollmentStartInvalid ? ["Start zapisow"] : []),
      ...(enrollmentEndInvalid ? ["Koniec zapisow"] : []),
    ]
  );
}

export function getCourseValidationError(formState: CourseFormState) {
  return getCourseValidationResult(formState).message;
}

export function toCreateCourseRequest(formState: CourseFormState): CreateCourseRequest {
  return parseCourseFormState(formState);
}

export function toUpdateCourseRequest(formState: CourseFormState): UpdateCourseRequest {
  if (formState.id === null) {
    throw new Error("Course id is required.");
  }

  return {
    id: formState.id,
    ...parseCourseFormState(formState),
  };
}

export function getCoursesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

function parseCourseFormState(formState: CourseFormState): CreateCourseRequest {
  return {
    subjectId: Number(formState.subjectId),
    semesterId: Number(formState.semesterId),
    mainLecturerId: formState.mainLecturerId ? Number(formState.mainLecturerId) : null,
    code: formState.code.trim(),
    isActive: formState.isActive === "true",
    status: Number(formState.status),
    isPromoted: formState.isPromoted === "true",
    price: Number(formState.price),
    capacity: Number(formState.capacity),
    enrollmentStartAt: formState.enrollmentStartAt
      ? new Date(formState.enrollmentStartAt).toISOString()
      : null,
    enrollmentEndAt: formState.enrollmentEndAt
      ? new Date(formState.enrollmentEndAt).toISOString()
      : null,
    startDate: formState.startDate,
    endDate: formState.endDate,
    isCertified: formState.isCertified === "true",
    isTranscriptAvailable: formState.isTranscriptAvailable === "true",
    isSubsidized: formState.isSubsidized === "true",
    defaultLocation: formState.defaultLocation.trim(),
    defaultDeliveryMode: formState.defaultDeliveryMode.trim(),
    deliveries: parseCourseDeliveries(formState.deliveries),
  };
}

function parseCourseDeliveries(deliveries: CourseDeliveryFormState[]): CreateCourseDeliveryRequest[] {
  return deliveries.map((delivery, index) => ({
    id: delivery.id ?? undefined,
    subjectDeliveryId: Number(delivery.subjectDeliveryId),
    lecturers: delivery.lecturers
      .filter((lecturer) => lecturer.lecturerId)
      .map((lecturer, lecturerIndex) => ({
        lecturerId: Number(lecturer.lecturerId),
        sortOrder: lecturerIndex + 1,
      })),
    sortOrder: index + 1,
  }));
}

export function toCourseListItem(course: Course): CourseListItem {
  return {
    id: course.id,
    subjectId: course.subjectId,
    subjectCode: course.subjectCode,
    subjectTitle: course.subjectTitle,
    semesterId: course.semesterId,
    code: course.code,
    semesterName: course.semesterName,
    mainLecturerId: course.mainLecturerId,
    mainLecturerFullName: course.mainLecturerFullName,
    isPromoted: course.isPromoted,
    price: course.price,
    capacity: course.capacity,
    startDate: course.startDate,
    endDate: course.endDate,
    isActive: course.isActive,
    status: course.status,
    statusLabel: course.statusLabel,
    meetingCount: course.meetingCount,
    orderItemCount: course.orderItemCount,
    enrollmentCount: course.enrollmentCount,
    occupiedSeats: course.occupiedSeats,
    availableSeats: course.availableSeats,
    isSoldOut: course.isSoldOut,
  };
}

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function toDateTimeInputValue(value: string | null) {
  return value ? value.slice(0, 16) : "";
}

function formatDurationHours(minutes: number) {
  const hours = minutes / 60;
  return Number.isInteger(hours) ? hours.toString() : hours.toFixed(2);
}
