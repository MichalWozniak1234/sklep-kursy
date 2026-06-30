import type {
  CreateStudentGroupRequest,
  StudentGroup,
  StudentGroupListItem,
  UpdateStudentGroupRequest,
} from "@/features/student-groups/types/studentGroup";
import type { StudentGroupFormState } from "@/features/student-groups/types/studentGroupForm";

function parseOptionalInt(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseOptionalPositiveInt(value: string): number | null {
  const parsed = parseOptionalInt(value);
  return parsed && parsed > 0 ? parsed : null;
}

export function toStudentGroupListItem(group: StudentGroup | StudentGroupListItem): StudentGroupListItem {
  const full = group as StudentGroup;
  return {
    id: group.id,
    code: group.code,
    name: group.name,
    currentSemesterNumber: group.currentSemesterNumber,
    memberCount:
      "memberCount" in group ? group.memberCount : (full.members?.length ?? 0),
    activeMemberCount:
      "activeMemberCount" in group
        ? group.activeMemberCount
        : (full.members?.filter((member) => member.isActive).length ?? 0),
    isActive: group.isActive,
    studyPlanId: group.studyPlanId ?? null,
    studyPlanName: group.studyPlanName ?? "",
    fromSemesterNumber: group.fromSemesterNumber ?? null,
    specializationId: group.specializationId ?? null,
    specialization: group.specialization ?? "",
  };
}

export function toStudentGroupFormState(group: StudentGroup | StudentGroupListItem): StudentGroupFormState {
  return {
    id: group.id,
    code: group.code,
    name: group.name,
    isActive: group.isActive ? "true" : "false",
    currentSemesterNumber: group.currentSemesterNumber?.toString() ?? "",
    notes: "notes" in group ? group.notes : "",
    studyPlanId: group.studyPlanId ? String(group.studyPlanId) : "",
    fromSemesterNumber: group.fromSemesterNumber ? String(group.fromSemesterNumber) : "",
    specializationId: group.specializationId ? String(group.specializationId) : "",
  };
}

export function toCreateStudentGroupRequest(
  formState: StudentGroupFormState,
  memberStudentProfileIds: number[] = []
): CreateStudentGroupRequest {
  return {
    code: formState.code.trim(),
    name: formState.name.trim(),
    isActive: formState.isActive === "true",
    currentSemesterNumber: parseOptionalPositiveInt(formState.currentSemesterNumber),
    notes: formState.notes.trim(),
    studyPlanId: parseOptionalPositiveInt(formState.studyPlanId),
    fromSemesterNumber: parseOptionalPositiveInt(formState.fromSemesterNumber),
    specializationId: parseOptionalPositiveInt(formState.specializationId),
    memberStudentProfileIds,
    memberUserIds: [],
  };
}

export function toUpdateStudentGroupRequest(
  formState: StudentGroupFormState,
  memberStudentProfileIds: number[] = []
): UpdateStudentGroupRequest {
  if (formState.id === null) {
    throw new Error("Missing student group id.");
  }

  return {
    id: formState.id,
    ...toCreateStudentGroupRequest(formState, memberStudentProfileIds),
  };
}

export function toUpdateStudentGroupRequestFromGroup(
  group: StudentGroup,
  patch: Partial<
    Pick<CreateStudentGroupRequest, "studyPlanId" | "fromSemesterNumber" | "specializationId">
  > = {},
): UpdateStudentGroupRequest {
  return {
    id: group.id,
    code: group.code,
    name: group.name,
    isActive: group.isActive,
    currentSemesterNumber: group.currentSemesterNumber,
    notes: group.notes,
    studyPlanId: patch.studyPlanId !== undefined ? patch.studyPlanId : group.studyPlanId,
    fromSemesterNumber:
      patch.fromSemesterNumber !== undefined ? patch.fromSemesterNumber : group.fromSemesterNumber,
    specializationId:
      patch.specializationId !== undefined ? patch.specializationId : group.specializationId,
    memberStudentProfileIds: group.members
      .map((member) => member.studentProfileId)
      .filter((studentProfileId): studentProfileId is number => studentProfileId !== null),
    memberUserIds: [],
  };
}

export function getStudentGroupValidationResult(formState: StudentGroupFormState) {
  const fieldErrors: Record<string, string> = {};

  if (!formState.code.trim()) {
    fieldErrors.code = "Uzupelnij kod grupy.";
  }

  if (!formState.name.trim()) {
    fieldErrors.name = "Uzupelnij nazwe grupy.";
  }

  if (
    formState.currentSemesterNumber &&
    (!Number.isInteger(Number(formState.currentSemesterNumber)) ||
      Number(formState.currentSemesterNumber) <= 0)
  ) {
    fieldErrors.currentSemesterNumber = "Semestr musi byc dodatnia liczba calkowita.";
  }

  if (
    formState.fromSemesterNumber &&
    (!Number.isInteger(Number(formState.fromSemesterNumber)) ||
      Number(formState.fromSemesterNumber) <= 0)
  ) {
    fieldErrors.fromSemesterNumber = "Semestr poczatkowy musi byc dodatnia liczba calkowita.";
  }

  return {
    fieldErrors,
    message: Object.keys(fieldErrors).length > 0 ? "Popraw dane grupy studentow." : "",
  };
}

export function getStudentGroupsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }

  return fallbackMessage;
}
