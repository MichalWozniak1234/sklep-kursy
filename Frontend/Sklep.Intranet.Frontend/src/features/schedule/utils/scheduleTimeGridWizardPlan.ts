import type { CourseDelivery } from "@/features/courses/types/course";
import type { LecturerListItem } from "@/features/lecturers/types/lecturer";
import type { Room } from "@/features/rooms/types/room";
import type {
  ScheduleCourseListItemDto,
  ScheduleDraftRow,
} from "@/features/schedule/types/schedule";
import { STANDARD_SCHEDULE_BLOCKS, type ScheduleTimeBlock } from "@/features/schedule/utils/scheduleBlockHours";
import { dateTimeFromDateKeyAndMinutes } from "@/features/schedule/utils/scheduleDaySlots";
import { toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import { STATUS_SCHEDULED } from "@/features/schedule/utils/scheduleSaveMapper";

export interface PlannedMeetingEntry {
  id: string;
  startMinutes: number;
  endMinutes: number;
  roomId: number;
  lecturerId: number;
}

export interface TimeGridWizardDayPlan {
  dateKey: string;
  entries: PlannedMeetingEntry[];
}

export interface TimeGridWizardPlan {
  course: ScheduleCourseListItemDto;
  courseDelivery: CourseDelivery;
  deliveryModeId: number;
  deliveryModeName: string;
  timeGridId: number;
  timeGridName: string;
  dayPlans: TimeGridWizardDayPlan[];
}

export function createPlannedEntryId(): string {
  return `plan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createPlannedEntryFromBlock(
  block: ScheduleTimeBlock,
  roomId: number,
  lecturerId: number,
  defaultDurationMinutes: number
): PlannedMeetingEntry {
  const endMinutes =
    defaultDurationMinutes > 0
      ? Math.min(block.endMinutes, block.startMinutes + defaultDurationMinutes)
      : block.endMinutes;

  return {
    id: createPlannedEntryId(),
    startMinutes: block.startMinutes,
    endMinutes,
    roomId,
    lecturerId,
  };
}

export function buildDraftRowsFromTimeGridPlan(
  plan: TimeGridWizardPlan,
  rooms: Room[],
  lecturers: LecturerListItem[],
  createKey: () => string
): ScheduleDraftRow[] {
  const rows: ScheduleDraftRow[] = [];

  for (const dayPlan of plan.dayPlans) {
    for (const entry of dayPlan.entries) {
      const start = dateTimeFromDateKeyAndMinutes(dayPlan.dateKey, entry.startMinutes);
      const end = dateTimeFromDateKeyAndMinutes(dayPlan.dateKey, entry.endMinutes);
      const room = rooms.find((item) => item.id === entry.roomId);
      const lecturer = lecturers.find((item) => item.id === entry.lecturerId);

      rows.push({
        key: createKey(),
        serverId: null,
        courseId: plan.course.id,
        courseCode: plan.course.code,
        courseTitle: plan.course.subjectTitle,
        courseDeliveryId: plan.courseDelivery.id,
        courseDeliveryFormName: plan.courseDelivery.courseDeliveryFormName,
        roomId: entry.roomId,
        roomName: room?.name ?? "",
        lecturerId: entry.lecturerId,
        lecturerFullName: lecturer?.fullName ?? "",
        deliveryModeId: plan.deliveryModeId,
        deliveryModeName: plan.deliveryModeName,
        timeGridId: plan.timeGridId,
        timeGridName: plan.timeGridName,
        startAt: toLocalDateTimeString(start),
        endAt: toLocalDateTimeString(end),
        status: STATUS_SCHEDULED,
        cancellationReason: "",
        changeReason: "",
        rescheduledFromMeetingId: null,
        topic: "",
        notes: "",
      });
    }
  }

  return rows;
}

export function createDefaultManualEntry(
  roomId: number,
  lecturerId: number,
  defaultDurationMinutes: number
): PlannedMeetingEntry {
  const defaultBlock = STANDARD_SCHEDULE_BLOCKS[0]!;
  const endMinutes =
    defaultDurationMinutes > 0
      ? Math.min(defaultBlock.endMinutes, defaultBlock.startMinutes + defaultDurationMinutes)
      : defaultBlock.endMinutes;

  return {
    id: createPlannedEntryId(),
    startMinutes: defaultBlock.startMinutes,
    endMinutes,
    roomId,
    lecturerId,
  };
}

export function buildBulkManualEntryDayId(templateId: string, dateKey: string): string {
  return `bulk-manual:${templateId}:${dateKey}`;
}

export function expandBulkManualEntriesForDay(
  entries: PlannedMeetingEntry[],
  dateKey: string,
  lecturerId: number
): PlannedMeetingEntry[] {
  return entries.map((entry) => ({
    ...entry,
    id: buildBulkManualEntryDayId(entry.id, dateKey),
    lecturerId: entry.lecturerId > 0 ? entry.lecturerId : lecturerId,
  }));
}

export function isDerivedFromStandardBlock(entry: PlannedMeetingEntry): boolean {
  return STANDARD_SCHEDULE_BLOCKS.some(
    (block) =>
      block.startMinutes === entry.startMinutes && entry.endMinutes <= block.endMinutes
  );
}

export function stripBlockDerivedEntries(
  dayPlans: TimeGridWizardDayPlan[]
): TimeGridWizardDayPlan[] {
  return dayPlans.map((plan) => ({
    ...plan,
    entries: plan.entries.filter((entry) => !isDerivedFromStandardBlock(entry)),
  }));
}

export function buildBulkDayPlans(
  selectedDates: string[],
  blocks: ScheduleTimeBlock[],
  roomIdByBlockIndex: Record<number, number>,
  manualEntries: PlannedMeetingEntry[],
  lecturerId: number,
  defaultDurationMinutes: number
): TimeGridWizardDayPlan[] {
  return selectedDates.map((dateKey) => ({
    dateKey,
    entries: [
      ...blocks.map((block) =>
        createPlannedEntryFromBlock(
          block,
          roomIdByBlockIndex[block.index] ?? 0,
          lecturerId,
          defaultDurationMinutes
        )
      ),
      ...expandBulkManualEntriesForDay(manualEntries, dateKey, lecturerId),
    ].sort((a, b) => a.startMinutes - b.startMinutes),
  }));
}

export function applyBulkBlocksToDays(
  selectedDates: string[],
  blocks: ScheduleTimeBlock[],
  roomIdByBlockIndex: Record<number, number>,
  lecturerId: number,
  defaultDurationMinutes: number
): TimeGridWizardDayPlan[] {
  return buildBulkDayPlans(
    selectedDates,
    blocks,
    roomIdByBlockIndex,
    [],
    lecturerId,
    defaultDurationMinutes
  );
}
