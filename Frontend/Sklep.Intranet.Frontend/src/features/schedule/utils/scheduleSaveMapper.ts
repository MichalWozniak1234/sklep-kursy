import type {
  ScheduleDraftRow,
  ScheduleMeetingDto,
  ScheduleMeetingSaveItemDto,
  ScheduleSaveRequest,
} from "@/features/schedule/types/schedule";

const STATUS_SCHEDULED = 0;
const STATUS_CANCELLED = 1;
const STATUS_COMPLETED = 2;
const STATUS_RESCHEDULED = 3;

export function scheduleDraftRowToSaveItem(row: ScheduleDraftRow): ScheduleMeetingSaveItemDto {
  return {
    id: row.serverId,
    courseId: row.courseId,
    courseDeliveryId: row.courseDeliveryId,
    roomId: row.roomId,
    lecturerId: row.lecturerId,
    deliveryModeId: row.deliveryModeId,
    startAt: row.startAt,
    endAt: row.endAt,
    status: row.status,
    cancellationReason: row.cancellationReason ?? "",
    changeReason: row.changeReason ?? "",
    rescheduledFromMeetingId: row.rescheduledFromMeetingId ?? null,
  };
}

function sameInstant(a: string, b: string): boolean {
  return new Date(a).getTime() === new Date(b).getTime();
}

function needsRescheduleReason(baseline: ScheduleMeetingDto, row: ScheduleDraftRow): boolean {
  if (baseline.status !== STATUS_SCHEDULED) {
    return false;
  }

  return (
    !sameInstant(baseline.startAt, row.startAt) ||
    !sameInstant(baseline.endAt, row.endAt) ||
    baseline.roomId !== row.roomId ||
    baseline.lecturerId !== row.lecturerId ||
    baseline.courseDeliveryId !== row.courseDeliveryId
  );
}

export function isRowModified(baseline: ScheduleMeetingDto, row: ScheduleDraftRow): boolean {
  return (
    baseline.courseDeliveryId !== row.courseDeliveryId ||
    baseline.roomId !== row.roomId ||
    baseline.lecturerId !== row.lecturerId ||
    baseline.deliveryModeId !== row.deliveryModeId ||
    !sameInstant(baseline.startAt, row.startAt) ||
    !sameInstant(baseline.endAt, row.endAt) ||
    baseline.status !== row.status ||
    baseline.rescheduledFromMeetingId !== row.rescheduledFromMeetingId ||
    (baseline.status === STATUS_CANCELLED &&
      baseline.cancellationReason !== (row.cancellationReason ?? ""))
  );
}

export function meetingDtoToDraftRow(m: ScheduleMeetingDto, key?: string): ScheduleDraftRow {
  return {
    key: key ?? String(m.id),
    serverId: m.id,
    courseId: m.courseId,
    courseCode: m.courseCode,
    courseTitle: m.courseTitle,
    courseDeliveryId: m.courseDeliveryId,
    courseDeliveryFormName: m.courseDeliveryFormName,
    roomId: m.roomId,
    roomName: m.roomName,
    lecturerId: m.lecturerId,
    lecturerFullName: m.lecturerFullName,
    deliveryModeId: m.deliveryModeId,
    deliveryModeName: m.deliveryModeName,
    startAt: m.startAt,
    endAt: m.endAt,
    status: m.status,
    cancellationReason: m.cancellationReason ?? "",
    changeReason: m.changeReason ?? "",
    rescheduledFromMeetingId: m.rescheduledFromMeetingId,
    topic: m.topic ?? "",
    notes: m.notes ?? "",
  };
}

export function buildScheduleSaveRequest(
  semesterId: number,
  baselineById: Map<number, ScheduleMeetingDto>,
  rows: ScheduleDraftRow[],
  deletedIds: number[],
  allowRoomCapacityOverride = false
): ScheduleSaveRequest {
  const meetings: ScheduleMeetingSaveItemDto[] = [];

  for (const row of rows) {
    if (row.serverId === null) {
      meetings.push({ ...scheduleDraftRowToSaveItem(row), id: null });
      continue;
    }

    const baseline = baselineById.get(row.serverId);
    if (!baseline) {
      continue;
    }

    if (baseline.status === STATUS_RESCHEDULED) {
      continue;
    }

    if (isRowModified(baseline, row)) {
      meetings.push(scheduleDraftRowToSaveItem(row));
    }
  }

  return {
    semesterId,
    allowRoomCapacityOverride,
    deletedMeetingIds: [...deletedIds],
    meetings,
  };
}

export function validateDraftCompleteness(rows: ScheduleDraftRow[]): string | null {
  for (const row of rows) {
    if (!row.courseDeliveryId) {
      return `Wybierz forme realizacji (course delivery) dla wiersza: ${row.courseCode || row.key}.`;
    }

    if (!row.roomId || !row.lecturerId || !row.deliveryModeId) {
      return "Uzupelnij sale, prowadzacego i tryb realizacji dla wszystkich wierszy.";
    }
  }

  return null;
}

export function validateBeforeSave(
  baselineById: Map<number, ScheduleMeetingDto>,
  rows: ScheduleDraftRow[]
): string | null {
  for (const [index, row] of rows.entries()) {
    if (row.serverId != null && row.status === STATUS_RESCHEDULED) {
      const successor = rows.find(
        (candidate) =>
          candidate.serverId === null &&
          candidate.rescheduledFromMeetingId === row.serverId &&
          candidate.status === STATUS_SCHEDULED
      );

      if (!successor) {
        return `Spotkanie nr ${index + 1}: przelozone spotkanie musi miec dodane spotkanie nastepne.`;
      }

      if (sameInstant(row.startAt, successor.startAt) && sameInstant(row.endAt, successor.endAt)) {
        return `Spotkanie nr ${index + 1}: nastepca przelozonego spotkania musi miec inny termin.`;
      }
    }

    if (row.serverId === null) {
      continue;
    }

    const baseline = baselineById.get(row.serverId);
    if (!baseline) {
      continue;
    }

    if (!isRowModified(baseline, row)) {
      continue;
    }

    if (needsRescheduleReason(baseline, row) && !row.changeReason.trim()) {
      return `Spotkanie nr ${index + 1}: przy zmianie czasu, sali, prowadzacego lub formy realizacji podaj powod przelozenia.`;
    }
  }

  return null;
}

export { STATUS_SCHEDULED, STATUS_CANCELLED, STATUS_COMPLETED, STATUS_RESCHEDULED };
