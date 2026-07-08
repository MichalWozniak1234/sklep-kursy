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
    timeGridId: row.timeGridId,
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

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDateTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) {
    return "termin nieprawidlowy";
  }

  const date = `${pad2(start.getDate())}.${pad2(start.getMonth() + 1)}.${start.getFullYear()}`;
  const startTime = `${pad2(start.getHours())}:${pad2(start.getMinutes())}`;
  const endTime = `${pad2(end.getHours())}:${pad2(end.getMinutes())}`;
  return `${date}, ${startTime}-${endTime}`;
}

function formatDraftRowRef(row: ScheduleDraftRow, index: number): string {
  const course = [row.courseCode, row.courseTitle].filter(Boolean).join(" - ") || "Kurs bez nazwy";
  const details = [
    row.courseDeliveryFormName || "forma nieuzupelniona",
    formatDateTimeRange(row.startAt, row.endAt),
    row.roomName ? `sala ${row.roomName}` : "sala nieuzupelniona",
    row.lecturerFullName ? `prowadzacy ${row.lecturerFullName}` : "prowadzacy nieuzupelniony",
  ];

  return `Spotkanie ${index + 1}: ${course} (${details.join(", ")})`;
}

export function isRowModified(baseline: ScheduleMeetingDto, row: ScheduleDraftRow): boolean {
  return (
    baseline.courseDeliveryId !== row.courseDeliveryId ||
    baseline.roomId !== row.roomId ||
    baseline.lecturerId !== row.lecturerId ||
    baseline.deliveryModeId !== row.deliveryModeId ||
    baseline.timeGridId !== row.timeGridId ||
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
    timeGridId: m.timeGridId ?? null,
    timeGridName: m.timeGridName ?? "",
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
  for (const [index, row] of rows.entries()) {
    if (!row.courseDeliveryId) {
      return `${formatDraftRowRef(row, index)}: wybierz forme realizacji (course delivery).`;
    }

    if (!row.roomId || !row.lecturerId || !row.deliveryModeId) {
      return `${formatDraftRowRef(row, index)}: uzupelnij sale, prowadzacego i tryb realizacji.`;
    }
  }

  return null;
}

export function validateBeforeSave(
  baselineById: Map<number, ScheduleMeetingDto>,
  rows: ScheduleDraftRow[]
): string | null {
  void baselineById;

  for (const [index, row] of rows.entries()) {
    if (row.serverId != null && row.status === STATUS_RESCHEDULED) {
      const successor = rows.find(
        (candidate) =>
          candidate.serverId === null &&
          candidate.rescheduledFromMeetingId === row.serverId &&
          candidate.status === STATUS_SCHEDULED
      );

      if (successor && sameInstant(row.startAt, successor.startAt) && sameInstant(row.endAt, successor.endAt)) {
        return `${formatDraftRowRef(row, index)}: nastepca przelozonego spotkania musi miec inny termin.`;
      }
    }
  }

  return null;
}

export { STATUS_SCHEDULED, STATUS_CANCELLED, STATUS_COMPLETED, STATUS_RESCHEDULED };

export function isMeetingCountedForPlannedDuration(status: number): boolean {
  return status === STATUS_SCHEDULED || status === STATUS_COMPLETED;
}
