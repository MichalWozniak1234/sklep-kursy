import axios from "axios";
import type {
  Subject,
  SubjectDelivery,
  SubjectListItem,
  CreateSubjectRequest,
  UpdateSubjectRequest,
} from "@/features/subjects/types/subject";
import type {
  SubjectDeliveryFormState,
  SubjectFormState,
} from "@/features/subjects/types/subjectForm";
import {
  formatPlanLessonHours,
  planLessonHoursToStorageMinutes,
} from "@/utils/lessonHours";
import { createValidationResult } from "@/utils/validation";

interface ParsedSubjectFormState {
  categoryId: number;
  code: string;
  deliveries: CreateSubjectRequest["deliveries"];
  description: string;
  ects: number | null;
  title: string;
}

type SubjectField = "code" | "title" | "categoryId" | "deliveries";

export function createEmptySubjectDeliveryFormState(sortOrder: number): SubjectDeliveryFormState {
  return {
    id: null,
    courseDeliveryFormId: "",
    durationHours: "",
    requiresComputerRoom: false,
    sortOrder,
    courseDeliveryFormName: "",
  };
}

export function createSubjectDeliveryFormState(
  delivery: SubjectDelivery,
  sortOrder = delivery.sortOrder
): SubjectDeliveryFormState {
  return {
    id: delivery.id,
    courseDeliveryFormId: delivery.courseDeliveryFormId.toString(),
    durationHours: formatDurationHours(delivery.durationMinutes),
    requiresComputerRoom: delivery.requiresComputerRoom,
    sortOrder,
    courseDeliveryFormName: delivery.courseDeliveryFormName,
  };
}

export function toSubjectFormState(subject: Subject): SubjectFormState {
  return {
    id: subject.id,
    code: subject.code,
    title: subject.title,
    description: subject.description,
    categoryId: subject.categoryId.toString(),
    categoryName: subject.categoryName,
    ects: subject.ects?.toString() ?? "",
    deliveries: subject.deliveries.map((delivery) => createSubjectDeliveryFormState(delivery)),
    totalDurationHours: formatDurationHours(subject.totalDurationMinutes),
    courseCount: subject.courseCount.toString(),
    activeCourseCount: subject.activeCourseCount.toString(),
  };
}

export function toSubjectListItem(subject: Subject): SubjectListItem {
  return {
    id: subject.id,
    code: subject.code,
    title: subject.title,
    categoryId: subject.categoryId,
    categoryName: subject.categoryName,
    totalDurationMinutes: subject.totalDurationMinutes,
    suggestedPrice: subject.suggestedPrice,
    courseCount: subject.courseCount,
    activeCourseCount: subject.activeCourseCount,
  };
}

export function getSubjectValidationResult(formState: SubjectFormState) {
  const parsedCategoryId = Number(formState.categoryId);
  const codeMissing = !formState.code.trim();
  const titleMissing = !formState.title.trim();
  const categoryInvalid = Number.isNaN(parsedCategoryId) || parsedCategoryId <= 0;
  const deliveries = parseSubjectDeliveries(formState.deliveries);
  const hasDuplicateDeliveryForms = new Set<number>();
  const deliveriesInvalid =
    deliveries.length === 0 ||
    deliveries.some((delivery) => {
      if (delivery.courseDeliveryFormId <= 0 || delivery.durationMinutes <= 0) {
        return true;
      }

      if (hasDuplicateDeliveryForms.has(delivery.courseDeliveryFormId)) {
        return true;
      }

      hasDuplicateDeliveryForms.add(delivery.courseDeliveryFormId);
      return false;
    });

  return createValidationResult<SubjectField>(
    [
      ["code", codeMissing ? "Uzupelnij kod przedmiotu." : null],
      ["title", titleMissing ? "Uzupelnij nazwe przedmiotu." : null],
      ["categoryId", categoryInvalid ? "Wybierz kategorie przedmiotu." : null],
      ["deliveries", deliveriesInvalid ? "Uzupelnij poprawnie formy realizacji przedmiotu." : null],
    ]
  );
}

export function getSubjectValidationError(formState: SubjectFormState) {
  return getSubjectValidationResult(formState).message;
}

export function getSubjectsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateSubjectRequest(formState: SubjectFormState): CreateSubjectRequest {
  return parseSubjectFormState(formState);
}

export function toUpdateSubjectRequest(formState: SubjectFormState): UpdateSubjectRequest {
  if (formState.id === null) {
    throw new Error("Subject id is required for update.");
  }

  return {
    id: formState.id,
    ...parseSubjectFormState(formState),
  };
}

function parseSubjectFormState(formState: SubjectFormState): ParsedSubjectFormState {
  const parsedCategoryId = Number(formState.categoryId);
  const deliveries = parseSubjectDeliveries(formState.deliveries);

  if (
    !formState.code.trim() ||
    !formState.title.trim() ||
    Number.isNaN(parsedCategoryId) ||
    parsedCategoryId <= 0 ||
    deliveries.length === 0
  ) {
    throw new Error("Subject form state is invalid and cannot be converted into a request.");
  }

  return {
    code: formState.code.trim(),
    title: formState.title.trim(),
    description: formState.description.trim(),
    categoryId: parsedCategoryId,
    ects: parseEcts(formState.ects),
    deliveries,
  };
}

function parseEcts(rawValue: string): number | null {
  const normalized = rawValue.trim();
  if (!normalized) {
    return null;
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error("Subject form state is invalid and cannot be converted into a request.");
  }

  return Math.trunc(parsed);
}

function parseSubjectDeliveries(deliveries: SubjectDeliveryFormState[]): CreateSubjectRequest["deliveries"] {
  return deliveries.map((delivery, index) => ({
    id: delivery.id ?? undefined,
    courseDeliveryFormId: Number(delivery.courseDeliveryFormId),
    durationMinutes: planLessonHoursToStorageMinutes(
      Number(delivery.durationHours.replace(",", "."))
    ),
    requiresComputerRoom: delivery.requiresComputerRoom,
    sortOrder: index + 1,
  }));
}

function formatDurationHours(minutes: number) {
  return formatPlanLessonHours(minutes);
}
