import type { CourseDelivery } from "@/features/courses/types/course";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import type { Room } from "@/features/rooms/types/room";
import type {
  ScheduleCourseListItemDto,
  ScheduleDraftRow,
} from "@/features/schedule/types/schedule";
import {
  clockMinutesToLessonHoursRounded,
  planStorageMinutesToRequiredMeetingMinutes,
  storageMinutesToPlanLessonHoursRounded,
} from "@/utils/lessonHours";
import { isMeetingCountedForPlannedDuration } from "@/features/schedule/utils/scheduleSaveMapper";
import { type ScheduleTimeBlock } from "@/features/schedule/utils/scheduleBlockHours";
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

export function getRemainingDeliveryMinutes(
  planDurationMinutes: number,
  baselinePlannedMinutes: number,
  wizardPlannedMinutes: number,
  scheduleLessonHourMinutes: number
): number {
  const requiredMeetingMinutes = planStorageMinutesToRequiredMeetingMinutes(
    planDurationMinutes,
    scheduleLessonHourMinutes
  );
  if (requiredMeetingMinutes <= 0) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.max(
    0,
    requiredMeetingMinutes - baselinePlannedMinutes - wizardPlannedMinutes
  );
}

export function resolveBlockEntryMinutes(
  block: ScheduleTimeBlock,
  remainingMinutes?: number | null
): number {
  const blockMinutes = Math.max(0, block.endMinutes - block.startMinutes);
  if (remainingMinutes == null || !Number.isFinite(remainingMinutes)) {
    return blockMinutes;
  }

  if (remainingMinutes <= 0) {
    return 0;
  }

  return Math.min(blockMinutes, remainingMinutes);
}

export function createPlannedEntryFromBlock(
  block: ScheduleTimeBlock,
  roomId: number,
  lecturerId: number,
  _defaultDurationMinutes: number,
  maxDurationMinutes?: number | null
): PlannedMeetingEntry {
  const blockMinutes = Math.max(0, block.endMinutes - block.startMinutes);
  let entryMinutes = blockMinutes;

  if (maxDurationMinutes != null && maxDurationMinutes > 0) {
    entryMinutes = Math.min(entryMinutes, maxDurationMinutes);
  }

  return {
    id: createPlannedEntryId(),
    startMinutes: block.startMinutes,
    endMinutes: block.startMinutes + entryMinutes,
    roomId,
    lecturerId,
  };
}

export function buildDraftRowsFromTimeGridPlan(
  plan: TimeGridWizardPlan,
  rooms: Room[],
  lecturers: LecturerPickerItem[],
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
  standardBlocks: ScheduleTimeBlock[],
  roomId: number,
  lecturerId: number,
  defaultDurationMinutes: number
): PlannedMeetingEntry {
  const defaultBlock = standardBlocks[0]!;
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

export function isDerivedFromStandardBlock(
  entry: PlannedMeetingEntry,
  standardBlocks: ScheduleTimeBlock[]
): boolean {
  return findStandardBlockIndexForEntry(entry, standardBlocks) != null;
}

export function findStandardBlockIndexForEntry(
  entry: PlannedMeetingEntry,
  standardBlocks: ScheduleTimeBlock[]
): number | null {
  const block = standardBlocks.find(
    (candidate) =>
      candidate.startMinutes === entry.startMinutes && entry.endMinutes <= candidate.endMinutes
  );
  return block?.index ?? null;
}

export function stripBlockDerivedEntries(
  dayPlans: TimeGridWizardDayPlan[],
  standardBlocks: ScheduleTimeBlock[]
): TimeGridWizardDayPlan[] {
  return dayPlans.map((plan) => ({
    ...plan,
    entries: plan.entries.filter((entry) => !isDerivedFromStandardBlock(entry, standardBlocks)),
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

export function sumPlannedMeetingEntryMinutes(entries: PlannedMeetingEntry[]): number {
  return entries.reduce(
    (sum, entry) => sum + Math.max(0, entry.endMinutes - entry.startMinutes),
    0
  );
}

export function sumDayPlansPlannedMinutes(dayPlans: TimeGridWizardDayPlan[]): number {
  return dayPlans.reduce(
    (sum, plan) => sum + sumPlannedMeetingEntryMinutes(plan.entries),
    0
  );
}

export function sumDraftRowPlannedMinutes(
  rows: ScheduleDraftRow[],
  courseId: number,
  courseDeliveryId: number
): number {
  return rows
    .filter((row) => row.courseId === courseId && row.courseDeliveryId === courseDeliveryId)
    .filter((row) => isMeetingCountedForPlannedDuration(row.status))
    .reduce((sum, row) => {
      const start = new Date(row.startAt).getTime();
      const end = new Date(row.endAt).getTime();
      const minutes =
        Number.isFinite(start) && Number.isFinite(end)
          ? Math.max(0, Math.round((end - start) / 60000))
          : 0;
      return sum + minutes;
    }, 0);
}

export interface DeliveryHoursProgress {
  balanceMinutes: number;
  plannedHours: number;
  plannedMinutes: number;
  remainingHours: number;
  remainingMinutes: number;
  requiredMeetingMinutes: number;
  totalHours: number;
}

export function computeDeliveryHoursProgress(
  planDurationMinutes: number,
  baselinePlannedMinutes: number,
  wizardPlannedMinutes: number,
  scheduleLessonHourMinutes?: number
): DeliveryHoursProgress | null {
  if (planDurationMinutes <= 0 || scheduleLessonHourMinutes == null || scheduleLessonHourMinutes <= 0) {
    return null;
  }

  const plannedMinutes = Math.max(0, baselinePlannedMinutes + wizardPlannedMinutes);
  const totalHours = storageMinutesToPlanLessonHoursRounded(planDurationMinutes);
  const plannedHours = clockMinutesToLessonHoursRounded(plannedMinutes, scheduleLessonHourMinutes);
  const requiredMeetingMinutes = planStorageMinutesToRequiredMeetingMinutes(
    planDurationMinutes,
    scheduleLessonHourMinutes
  );
  const balanceMinutes = requiredMeetingMinutes - plannedMinutes;
  const remainingMinutes = Math.max(0, balanceMinutes);
  const remainingHours = Math.max(0, totalHours - plannedHours);

  return {
    balanceMinutes,
    plannedHours,
    plannedMinutes,
    remainingHours,
    remainingMinutes,
    requiredMeetingMinutes,
    totalHours,
  };
}

export function isWizardHoursOverplanned(
  planDurationMinutes: number,
  baselinePlannedMinutes: number,
  wizardPlannedMinutes: number,
  scheduleLessonHourMinutes?: number
): boolean {
  if (planDurationMinutes <= 0 || scheduleLessonHourMinutes == null || scheduleLessonHourMinutes <= 0) {
    return false;
  }

  const plannedMinutes = baselinePlannedMinutes + wizardPlannedMinutes;
  const requiredMeetingMinutes = planStorageMinutesToRequiredMeetingMinutes(
    planDurationMinutes,
    scheduleLessonHourMinutes
  );
  return plannedMinutes > requiredMeetingMinutes;
}

export function canAddWizardMeetingMinutes(
  planDurationMinutes: number,
  baselinePlannedMinutes: number,
  wizardPlannedMinutes: number,
  additionalMinutes: number,
  scheduleLessonHourMinutes: number
): boolean {
  if (planDurationMinutes <= 0 || additionalMinutes <= 0) {
    return true;
  }

  const requiredMeetingMinutes = planStorageMinutesToRequiredMeetingMinutes(
    planDurationMinutes,
    scheduleLessonHourMinutes
  );

  return (
    baselinePlannedMinutes + wizardPlannedMinutes + additionalMinutes <= requiredMeetingMinutes
  );
}

export function canAddWizardBlock(
  planDurationMinutes: number,
  baselinePlannedMinutes: number,
  wizardPlannedMinutes: number,
  block: ScheduleTimeBlock,
  scheduleLessonHourMinutes: number,
  minMeetingMinutes = 15
): boolean {
  const entryMinutes = resolveBlockEntryMinutes(
    block,
    getRemainingDeliveryMinutes(
      planDurationMinutes,
      baselinePlannedMinutes,
      wizardPlannedMinutes,
      scheduleLessonHourMinutes
    )
  );

  return entryMinutes >= minMeetingMinutes;
}
