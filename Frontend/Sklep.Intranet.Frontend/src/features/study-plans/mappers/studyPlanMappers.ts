import type {
  CreateStudyPlanRequest,
  StudyPlan,
  StudyPlanListItem,
  UpdateStudyPlanRequest,
} from "@/features/study-plans/types/studyPlan";
import type { StudyPlanFormState } from "@/features/study-plans/types/studyPlanForm";

function parseOptionalInt(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseOptionalFk(value: string): number | null {
  const parsed = parseOptionalInt(value);
  return parsed && parsed > 0 ? parsed : null;
}

function parseOptionalWorkerId(value: string): number | null {
  return parseOptionalFk(value);
}

export function toStudyPlanListItem(plan: StudyPlan | StudyPlanListItem): StudyPlanListItem {
  const full = plan as StudyPlan;
  return {
    id: plan.id,
    type: plan.type,
    typeLabel: plan.typeLabel,
    name: plan.name,
    code: plan.code,
    isActive: plan.isActive,
    semesterCount: plan.semesterCount,
    assignedStudentsCount:
      "assignedStudentsCount" in plan
        ? plan.assignedStudentsCount
        : (full.students?.length ?? 0),
    badgeLabel: plan.badgeLabel ?? "",
  };
}

export function getStudyPlansApiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return fallback;
  }

  const response = (error as { response?: { status?: number; data?: unknown } }).response;
  if (response?.status === 403) {
    return "Brak uprawnień Admin do zapisu planu studiów.";
  }

  const data = response?.data;
  if (typeof data === "object" && data !== null && "message" in data) {
    const message = (data as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}

export function toStudyPlanFormState(plan: StudyPlan | StudyPlanListItem): StudyPlanFormState {
  const full = plan as StudyPlan;
  return {
    id: plan.id,
    type: String(plan.type),
    name: plan.name,
    code: plan.code,
    isActive: plan.isActive ? "true" : "false",
    sortOrder: String("sortOrder" in plan ? plan.sortOrder : 0),
    semesterCount: String(plan.semesterCount),
    badgeLabel: plan.badgeLabel ?? "",
    universityId: full.universityId ? String(full.universityId) : "",
    fieldOfStudyId: full.fieldOfStudyId ? String(full.fieldOfStudyId) : "",
    deliveryModeId: full.deliveryModeId ? String(full.deliveryModeId) : "",
    studyTypeId: full.studyTypeId ? String(full.studyTypeId) : "",
    studyLanguageId: full.studyLanguageId ? String(full.studyLanguageId) : "",
    studyYearsStart: full.studyYearsStart ? String(full.studyYearsStart) : "",
    studyYearsEnd: full.studyYearsEnd ? String(full.studyYearsEnd) : "",
    firstSemesterType: String(full.firstSemesterType ?? 0),
    facultyId: full.facultyId ? String(full.facultyId) : "",
    specializationIds: (full.specializationIds ?? []).map(String),
    advisorWorkerId: full.advisorWorkerId ? String(full.advisorWorkerId) : "",
  };
}

export function toCreateStudyPlanRequest(formState: StudyPlanFormState): CreateStudyPlanRequest {
  return {
    type: Number(formState.type),
    name: formState.name.trim(),
    code: formState.code.trim(),
    isActive: formState.isActive === "true",
    sortOrder: Number(formState.sortOrder || 0),
    semesterCount: Math.max(Number(formState.semesterCount || 1), 1),
    badgeLabel: formState.badgeLabel.trim(),
    universityId: parseOptionalFk(formState.universityId),
    fieldOfStudyId: parseOptionalFk(formState.fieldOfStudyId),
    deliveryModeId: parseOptionalFk(formState.deliveryModeId),
    studyTypeId: parseOptionalFk(formState.studyTypeId),
    studyLanguageId: parseOptionalFk(formState.studyLanguageId),
    studyYearsStart: parseOptionalInt(formState.studyYearsStart),
    studyYearsEnd: parseOptionalInt(formState.studyYearsEnd),
    firstSemesterType: Number(formState.firstSemesterType || 0),
    facultyId: parseOptionalFk(formState.facultyId),
    specializationIds: formState.specializationIds.map(Number).filter((id) => id > 0),
    advisorWorkerId: parseOptionalWorkerId(formState.advisorWorkerId),
  };
}

export function toUpdateStudyPlanRequest(formState: StudyPlanFormState): UpdateStudyPlanRequest {
  if (formState.id === null) {
    throw new Error("Missing study plan id.");
  }

  return {
    id: formState.id,
    ...toCreateStudyPlanRequest(formState),
  };
}
