import type {
  ScheduleConflictItemDto,
  ScheduleValidationResultDto,
} from "@/features/schedule/types/schedule";

function isGeneratorKind(kind: string): boolean {
  return kind.startsWith("Generator");
}

function isItemForCourse(
  meetingId: number | null | undefined,
  courseMeetingIds: Set<number>,
  courseCode: string | undefined,
  message: string,
  kind: string
): boolean {
  if (isGeneratorKind(kind)) {
    return true;
  }

  if (meetingId != null) {
    return courseMeetingIds.has(meetingId);
  }

  if (courseCode) {
    return message.includes(courseCode);
  }

  return false;
}

function isConflictForCourse(
  conflict: ScheduleConflictItemDto,
  courseMeetingIds: Set<number>,
  courseCode: string | undefined
): boolean {
  if (isGeneratorKind(conflict.kind)) {
    return true;
  }

  const meetingIds = [conflict.meetingIdA, conflict.meetingIdB].filter(
    (id): id is number => id != null
  );

  if (meetingIds.some((id) => courseMeetingIds.has(id))) {
    return true;
  }

  if (courseCode && conflict.message.includes(courseCode)) {
    return true;
  }

  return false;
}

export function filterValidationForCourse(
  validation: ScheduleValidationResultDto,
  courseMeetingIds: Set<number>,
  courseCode?: string
): ScheduleValidationResultDto {
  const warnings = validation.warnings.filter((warning) =>
    isItemForCourse(
      warning.meetingId,
      courseMeetingIds,
      courseCode,
      warning.message,
      warning.kind
    )
  );

  const blockingConflicts = validation.blockingConflicts.filter((conflict) =>
    isConflictForCourse(conflict, courseMeetingIds, courseCode)
  );

  return {
    canSave: blockingConflicts.length === 0,
    warnings,
    blockingConflicts,
  };
}
