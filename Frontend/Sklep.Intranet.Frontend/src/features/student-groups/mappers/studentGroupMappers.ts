import type {
  CreateStudentGroupRequest,
  StudentGroup,
  StudentGroupListItem,
  UpdateStudentGroupRequest,
} from "@/features/student-groups/types/studentGroup";
import type { StudentGroupFormState } from "@/features/student-groups/types/studentGroupForm";

export function toStudentGroupFormState(group: StudentGroup | StudentGroupListItem): StudentGroupFormState {
  return {
    id: group.id,
    code: group.code,
    name: group.name,
    isActive: group.isActive ? "true" : "false",
    currentSemesterNumber: group.currentSemesterNumber?.toString() ?? "",
    notes: "notes" in group ? group.notes : "",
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
    currentSemesterNumber: formState.currentSemesterNumber
      ? Number(formState.currentSemesterNumber)
      : null,
    notes: formState.notes.trim(),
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
