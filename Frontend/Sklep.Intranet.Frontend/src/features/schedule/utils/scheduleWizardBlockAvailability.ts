import type {
  ScheduleConflictItemDto,
  ScheduleDraftRow,
  ScheduleWizardBlockAvailabilityRequest,
  ScheduleWizardBlockAvailabilityResultDto,
  ScheduleWizardBlockSlotDto,
  ScheduleWizardPlannedSlotDto,
  WizardBlockAvailabilityState,
  WizardBlockLockState,
} from "@/features/schedule/types/schedule";
import {
  getBlocksInWindow,
  type ScheduleTimeBlock,
} from "@/features/schedule/utils/scheduleBlockHours";
import { formatDayKey } from "@/features/schedule/utils/scheduleGridLayout";
import {
  STATUS_CANCELLED,
  STATUS_RESCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";
import {
  buildBulkManualEntryDayId,
  type TimeGridWizardDayPlan,
} from "@/features/schedule/utils/scheduleTimeGridWizardPlan";

const CONFLICT_KIND_LABELS: Record<string, string> = {
  Room: "Kolizja sali",
  Lecturer: "Kolizja prowadzacego",
  Course: "Kolizja kursu",
  Student: "Kolizja studenta",
  Holiday: "Dzien wolny",
  RoomCapacity: "Za mala sala",
  RemoteAllowedTime: "Niedozwolony termin zdalny",
  WeekendStationary: "Weekend stacjonarny",
  InvalidTimeRange: "Nieprawidlowy czas",
};

export function buildWizardSlotKey(dateKey: string, blockIndex: number): string {
  return `${dateKey}:${blockIndex}`;
}

export function buildWizardEntrySlotKey(entryId: string): string {
  return `entry:${entryId}`;
}

export function conflictKindLabel(kind: string): string {
  return CONFLICT_KIND_LABELS[kind] ?? "Kolizja";
}

export function summarizeBlockingReasons(reasons: ScheduleConflictItemDto[]): string {
  if (reasons.length === 0) {
    return "Wolny";
  }

  const labels = [...new Set(reasons.map((reason) => conflictKindLabel(reason.kind)))];
  return labels.join(", ");
}

export function formatConflictTooltip(state: WizardBlockLockState): string {
  if (state.blockingReasons.length > 0) {
    return state.blockingReasons
      .map((reason) => `${conflictKindLabel(reason.kind)}: ${reason.message}`)
      .join("\n");
  }

  return state.detail;
}

export function buildPrerequisiteLockState(message: string): WizardBlockLockState {
  return {
    kind: "prerequisite",
    label: message,
    blockingReasons: [],
    detail: message,
  };
}

export function buildLoadingLockState(): WizardBlockLockState {
  return {
    kind: "loading",
    label: "Sprawdzanie...",
    blockingReasons: [],
    detail: "",
  };
}

export function resolveBlockLockState(args: {
  availability: WizardBlockAvailabilityState;
  hasLecturer: boolean;
  isLoadingAvailability: boolean;
}): WizardBlockLockState {
  if (!args.hasLecturer) {
    return buildPrerequisiteLockState("Najpierw wybierz prowadzacego");
  }
  if (args.isLoadingAvailability && args.availability.blockingReasons.length === 0) {
    return buildLoadingLockState();
  }
  if (!args.availability.available && args.availability.blockingReasons.length === 0) {
    return buildLoadingLockState();
  }
  if (args.availability.available) {
    return {
      kind: "free",
      label: "Wolny",
      blockingReasons: [],
      detail: "",
    };
  }

  const detail =
    args.availability.blockingReasons[0]?.message ??
    args.availability.label;

  return {
    kind: "conflict",
    label: args.availability.label,
    blockingReasons: args.availability.blockingReasons,
    detail,
  };
}

export function toAvailabilityState(
  result: ScheduleWizardBlockAvailabilityResultDto | undefined
): WizardBlockAvailabilityState {
  if (!result) {
    return {
      available: false,
      blockingReasons: [],
      label: "Sprawdzanie...",
    };
  }

  return {
    available: result.available,
    blockingReasons: result.blockingReasons,
    label: result.available ? "Wolny" : summarizeBlockingReasons(result.blockingReasons),
  };
}

export function buildWizardAlreadyPlanned(args: {
  courseId: number;
  courseDeliveryId: number;
  dayPlans: TimeGridWizardDayPlan[];
  draftRows: ScheduleDraftRow[];
}): ScheduleWizardPlannedSlotDto[] {
  const planned: ScheduleWizardPlannedSlotDto[] = [];
  const seenKeys = new Set<string>();

  for (const plan of args.dayPlans) {
    for (const entry of plan.entries) {
      if (seenKeys.has(entry.id)) {
        continue;
      }
      seenKeys.add(entry.id);
      planned.push({
        key: entry.id,
        dateKey: plan.dateKey,
        startMinutes: entry.startMinutes,
        endMinutes: entry.endMinutes,
        roomId: entry.roomId,
        lecturerId: entry.lecturerId,
        courseId: args.courseId,
        courseDeliveryId: args.courseDeliveryId,
      });
    }
  }

  for (const row of args.draftRows) {
    if (row.status === STATUS_CANCELLED || row.status === STATUS_RESCHEDULED) {
      continue;
    }

    const start = new Date(row.startAt);
    const end = new Date(row.endAt);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
      continue;
    }

    planned.push({
      key: row.key,
      dateKey: formatDayKey(start),
      startMinutes: start.getHours() * 60 + start.getMinutes(),
      endMinutes: end.getHours() * 60 + end.getMinutes(),
      roomId: row.roomId,
      lecturerId: row.lecturerId,
      courseId: row.courseId,
      courseDeliveryId: row.courseDeliveryId,
    });
  }

  return planned;
}

export function buildWizardAvailabilitySlots(args: {
  dateKeys: string[];
  dayPlans: TimeGridWizardDayPlan[];
  preferredEndMinutes: number;
  preferredStartMinutes: number;
  standardBlocks: ScheduleTimeBlock[];
}): ScheduleWizardBlockSlotDto[] {
  const blocks = getBlocksInWindow(
    args.standardBlocks,
    args.preferredStartMinutes,
    args.preferredEndMinutes
  );
  const slots: ScheduleWizardBlockSlotDto[] = [];
  const seen = new Set<string>();

  for (const dateKey of args.dateKeys) {
    for (const block of blocks) {
      const key = buildWizardSlotKey(dateKey, block.index);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      slots.push({
        key,
        dateKey,
        startMinutes: block.startMinutes,
        endMinutes: block.endMinutes,
      });
    }
  }

  for (const plan of args.dayPlans) {
    for (const entry of plan.entries) {
      const standardBlock = args.standardBlocks.find(
        (block) => block.startMinutes === entry.startMinutes && block.endMinutes === entry.endMinutes
      );
      if (standardBlock) {
        continue;
      }

      const key = buildWizardEntrySlotKey(entry.id);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      slots.push({
        key,
        dateKey: plan.dateKey,
        startMinutes: entry.startMinutes,
        endMinutes: entry.endMinutes,
        roomId: entry.roomId,
        lecturerId: entry.lecturerId,
      });
    }
  }

  return slots;
}

export function buildWizardAvailabilityRequest(args: {
  semesterId: number;
  courseId: number;
  courseDeliveryId: number;
  roomId: number;
  lecturerId: number;
  timeGridId: number;
  dateKeys: string[];
  dayPlans: TimeGridWizardDayPlan[];
  draftRows: ScheduleDraftRow[];
  preferredStartMinutes: number;
  preferredEndMinutes: number;
  standardBlocks: ScheduleTimeBlock[];
}): ScheduleWizardBlockAvailabilityRequest | null {
  if (
    args.semesterId <= 0 ||
    args.courseId <= 0 ||
    args.courseDeliveryId <= 0 ||
    args.lecturerId <= 0 ||
    args.dateKeys.length === 0
  ) {
    return null;
  }

  const slots = buildWizardAvailabilitySlots({
    dateKeys: args.dateKeys,
    dayPlans: args.dayPlans,
    preferredEndMinutes: args.preferredEndMinutes,
    preferredStartMinutes: args.preferredStartMinutes,
    standardBlocks: args.standardBlocks,
  });

  if (slots.length === 0) {
    return null;
  }

  return {
    semesterId: args.semesterId,
    courseId: args.courseId,
    courseDeliveryId: args.courseDeliveryId,
    roomId: args.roomId,
    lecturerId: args.lecturerId,
    timeGridId: args.timeGridId > 0 ? args.timeGridId : null,
    alreadyPlanned: buildWizardAlreadyPlanned({
      courseId: args.courseId,
      courseDeliveryId: args.courseDeliveryId,
      dayPlans: args.dayPlans,
      draftRows: args.draftRows,
    }),
    slots,
  };
}

export function mapAvailabilityResults(
  results: ScheduleWizardBlockAvailabilityResultDto[]
): Map<string, WizardBlockAvailabilityState> {
  return new Map(
    results.map((result) => [result.key, toAvailabilityState(result)])
  );
}

export function getDayBlockAvailability(
  availabilityByKey: Map<string, WizardBlockAvailabilityState>,
  dateKey: string,
  block: ScheduleTimeBlock
): WizardBlockAvailabilityState {
  return (
    availabilityByKey.get(buildWizardSlotKey(dateKey, block.index)) ?? {
      available: false,
      blockingReasons: [],
      label: "Sprawdzanie...",
    }
  );
}

export function getBulkBlockAvailability(
  availabilityByKey: Map<string, WizardBlockAvailabilityState>,
  dateKeys: string[],
  block: ScheduleTimeBlock
): WizardBlockAvailabilityState {
  if (dateKeys.length === 0) {
    return {
      available: false,
      blockingReasons: [],
      label: "Sprawdzanie...",
    };
  }

  const states = dateKeys.map((dateKey) =>
    availabilityByKey.get(buildWizardSlotKey(dateKey, block.index))
  );

  if (states.some((state) => !state)) {
    return {
      available: false,
      blockingReasons: [],
      label: "Sprawdzanie...",
    };
  }

  const blockingReasons = states.flatMap((state) => state!.blockingReasons);
  const available = states.every((state) => state!.available);

  return {
    available,
    blockingReasons,
    label: available ? "Wolny" : summarizeBlockingReasons(blockingReasons),
  };
}

export function getEntryAvailability(
  availabilityByKey: Map<string, WizardBlockAvailabilityState>,
  entryId: string
): WizardBlockAvailabilityState | null {
  return availabilityByKey.get(buildWizardEntrySlotKey(entryId)) ?? null;
}

export function getBulkManualEntryAvailability(
  availabilityByKey: Map<string, WizardBlockAvailabilityState>,
  templateEntryId: string,
  dateKeys: string[]
): WizardBlockAvailabilityState | null {
  if (dateKeys.length === 0) {
    return null;
  }

  const states = dateKeys.map((dateKey) =>
    getEntryAvailability(
      availabilityByKey,
      buildBulkManualEntryDayId(templateEntryId, dateKey)
    )
  );

  if (states.some((state) => !state)) {
    return {
      available: false,
      blockingReasons: [],
      label: "Sprawdzanie...",
    };
  }

  const blockingReasons = states.flatMap((state) => state!.blockingReasons);
  const available = states.every((state) => state!.available);

  return {
    available,
    blockingReasons,
    label: available ? "Wolny" : summarizeBlockingReasons(blockingReasons),
  };
}

export function buildAvailabilityTooltip(state: WizardBlockAvailabilityState): string {
  if (state.available) {
    return "Dodaj spotkanie";
  }

  if (state.blockingReasons.length === 0) {
    return state.label;
  }

  return state.blockingReasons.map((reason) => reason.message).join("\n");
}

function isUnavailableAvailability(
  state: WizardBlockAvailabilityState | null | undefined
): boolean {
  return Boolean(state && !state.available);
}

export function hasUnresolvedWizardConflicts(args: {
  assignmentMode: "bulk" | "perDay";
  availabilityByKey: Map<string, WizardBlockAvailabilityState>;
  bulkBlockIndexes: number[];
  bulkManualEntryIds: string[];
  dayPlans: TimeGridWizardDayPlan[];
  normalizedSelectedDates: string[];
  standardBlocks: ScheduleTimeBlock[];
}): boolean {
  if (args.assignmentMode === "perDay") {
    for (const plan of args.dayPlans) {
      for (const entry of plan.entries) {
        const standardBlock = args.standardBlocks.find(
          (block) =>
            block.startMinutes === entry.startMinutes && block.endMinutes === entry.endMinutes
        );

        if (standardBlock) {
          const state = args.availabilityByKey.get(
            buildWizardSlotKey(plan.dateKey, standardBlock.index)
          );
          if (isUnavailableAvailability(state)) {
            return true;
          }
          continue;
        }

        if (isUnavailableAvailability(getEntryAvailability(args.availabilityByKey, entry.id))) {
          return true;
        }
      }
    }

    return false;
  }

  for (const blockIndex of args.bulkBlockIndexes) {
    for (const dateKey of args.normalizedSelectedDates) {
      const state = args.availabilityByKey.get(buildWizardSlotKey(dateKey, blockIndex));
      if (isUnavailableAvailability(state)) {
        return true;
      }
    }
  }

  for (const entryId of args.bulkManualEntryIds) {
    const state = getBulkManualEntryAvailability(
      args.availabilityByKey,
      entryId,
      args.normalizedSelectedDates
    );
    if (isUnavailableAvailability(state)) {
      return true;
    }
  }

  return false;
}
