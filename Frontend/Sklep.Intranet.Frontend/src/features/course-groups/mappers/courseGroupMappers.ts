import type {
  CourseGroup,
  CourseGroupListItem,
  CreateCourseGroupRequest,
  UpdateCourseGroupRequest,
} from "@/features/course-groups/types/courseGroup";
import type { CourseGroupFormState } from "@/features/course-groups/types/courseGroupForm";

export function toCourseGroupFormState(group: CourseGroup | CourseGroupListItem): CourseGroupFormState {
  return {
    id: group.id,
    courseId: group.courseId.toString(),
    name: group.name,
    isActive: group.isActive ? "true" : "false",
    studentGroupIds: "studentGroups" in group
      ? group.studentGroups.map((item) => item.studentGroupId.toString())
      : [],
  };
}

export function toCreateCourseGroupRequest(
  formState: CourseGroupFormState,
  memberStudentProfileIds: number[] = [],
  memberUserIds: string[] = [],
  excludedStudentGroupMemberStudentProfileIds: number[] = [],
  excludedStudentGroupMemberUserIds: string[] = [],
  removedMemberIds: number[] = []
): CreateCourseGroupRequest {
  return {
    courseId: Number(formState.courseId),
    name: formState.name.trim(),
    isActive: formState.isActive === "true",
    studentGroupIds: formState.studentGroupIds.map(Number),
    memberStudentProfileIds,
    memberUserIds,
    removedMemberIds,
    excludedStudentGroupMemberStudentProfileIds,
    excludedStudentGroupMemberUserIds,
  };
}

export function toUpdateCourseGroupRequest(
  formState: CourseGroupFormState,
  memberStudentProfileIds: number[] = [],
  memberUserIds: string[] = [],
  excludedStudentGroupMemberStudentProfileIds: number[] = [],
  excludedStudentGroupMemberUserIds: string[] = [],
  removedMemberIds: number[] = []
): UpdateCourseGroupRequest {
  if (formState.id === null) {
    throw new Error("Missing course group id.");
  }

  return {
    id: formState.id,
    ...toCreateCourseGroupRequest(
      formState,
      memberStudentProfileIds,
      memberUserIds,
      excludedStudentGroupMemberStudentProfileIds,
      excludedStudentGroupMemberUserIds,
      removedMemberIds
    ),
  };
}

export function getCourseGroupValidationResult(formState: CourseGroupFormState) {
  const fieldErrors: Record<string, string> = {};

  if (!formState.courseId) {
    fieldErrors.courseId = "Wybierz kurs.";
  }

  if (!formState.name.trim()) {
    fieldErrors.name = "Uzupelnij nazwe grupy kursu.";
  }

  return {
    fieldErrors,
    message: Object.keys(fieldErrors).length > 0 ? "Popraw dane grupy kursu." : "",
  };
}

export function getCourseGroupsApiErrorMessage(error: unknown, fallbackMessage: string) {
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
