import type { TimeInterval } from "@/features/schedule/utils/scheduleDaySlots";
import { formatMinutesLabel, overlapsMinutes } from "@/features/schedule/utils/scheduleDaySlots";

export interface ScheduleTimeBlock {
  index: number;
  startMinutes: number;
  endMinutes: number;
  label: string;
}

/** Domyślne bloki — fallback testów / offline (docs/harmonogram.md). */
export const DEFAULT_STANDARD_BLOCKS: ScheduleTimeBlock[] = [
  { index: 0, startMinutes: 8 * 60, endMinutes: 10 * 60 + 15, label: "08:00 - 10:15" },
  { index: 1, startMinutes: 10 * 60 + 30, endMinutes: 12 * 60 + 45, label: "10:30 - 12:45" },
  { index: 2, startMinutes: 13 * 60 + 30, endMinutes: 15 * 60 + 45, label: "13:30 - 15:45" },
  { index: 3, startMinutes: 16 * 60, endMinutes: 18 * 60 + 15, label: "16:00 - 18:15" },
  { index: 4, startMinutes: 18 * 60 + 30, endMinutes: 20 * 60 + 45, label: "18:30 - 20:45" },
];

/** @deprecated Użyj bloków z GET /schedule/settings. */
export const STANDARD_SCHEDULE_BLOCKS = DEFAULT_STANDARD_BLOCKS;

export function resolveStandardBlockMinutes(blocks: ScheduleTimeBlock[]): number {
  if (blocks.length === 0) {
    return Math.max(
      ...DEFAULT_STANDARD_BLOCKS.map((block) => block.endMinutes - block.startMinutes)
    );
  }

  return Math.max(...blocks.map((block) => block.endMinutes - block.startMinutes));
}

export function getBlocksInWindow(
  blocks: ScheduleTimeBlock[],
  windowStartMinutes: number,
  windowEndMinutes: number
): ScheduleTimeBlock[] {
  return blocks.filter(
    (block) => block.endMinutes > windowStartMinutes && block.startMinutes < windowEndMinutes
  );
}

export function isBlockFree(block: ScheduleTimeBlock, occupied: TimeInterval[]): boolean {
  return !occupied.some((interval) =>
    overlapsMinutes(block.startMinutes, block.endMinutes, interval.startMinutes, interval.endMinutes)
  );
}

export function computeFreeBlocks(
  blocks: ScheduleTimeBlock[],
  occupied: TimeInterval[],
  windowStartMinutes: number,
  windowEndMinutes: number
): ScheduleTimeBlock[] {
  return getBlocksInWindow(blocks, windowStartMinutes, windowEndMinutes).filter((block) =>
    isBlockFree(block, occupied)
  );
}

export function findBlockByStartMinutes(
  blocks: ScheduleTimeBlock[],
  startMinutes: number
): ScheduleTimeBlock | undefined {
  return blocks.find((block) => block.startMinutes === startMinutes);
}

export function findBlockByIndex(
  blocks: ScheduleTimeBlock[],
  index: number
): ScheduleTimeBlock | undefined {
  return blocks.find((block) => block.index === index);
}

export function minutesToTimeInputValue(minutes: number): string {
  return formatMinutesLabel(minutes);
}

export function timeInputValueToMinutes(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const parts = trimmed.split(":");
  const hours = Number(parts[0]);
  const mins = Number(parts[1]);
  if (!Number.isFinite(hours) || !Number.isFinite(mins)) {
    return null;
  }
  if (hours < 0 || hours > 23 || mins < 0 || mins > 59) {
    return null;
  }
  return hours * 60 + mins;
}

export const TIME_INPUT_STEP_MINUTES = 15;
export const TIME_INPUT_MIN_MINUTES = 0;
export const TIME_INPUT_MAX_MINUTES = 23 * 60 + 45;

export function adjustTimeInputMinutes(
  minutes: number,
  deltaSteps: number,
  step = TIME_INPUT_STEP_MINUTES
): number {
  const next = minutes + deltaSteps * step;
  return Math.min(TIME_INPUT_MAX_MINUTES, Math.max(TIME_INPUT_MIN_MINUTES, next));
}

export function clampTimeInputMinutes(
  minutes: number,
  minMinutes?: number,
  maxMinutes?: number
): number {
  let result = Math.min(TIME_INPUT_MAX_MINUTES, Math.max(TIME_INPUT_MIN_MINUTES, minutes));
  if (minMinutes != null) {
    result = Math.max(minMinutes, result);
  }
  if (maxMinutes != null) {
    result = Math.min(maxMinutes, result);
  }
  return result;
}
