import type { TimeInterval } from "@/features/schedule/utils/scheduleDaySlots";
import { formatMinutesLabel, overlapsMinutes } from "@/features/schedule/utils/scheduleDaySlots";

/** Standardowy blok zajęć — 135 minut (docs/harmonogram.md). */
export const STANDARD_BLOCK_DURATION_MINUTES = 135;

export interface ScheduleTimeBlock {
  index: number;
  startMinutes: number;
  endMinutes: number;
  label: string;
}

/** Domyślne bloki godzinowe z przerwami (docs/harmonogram.md). */
export const STANDARD_SCHEDULE_BLOCKS: ScheduleTimeBlock[] = [
  { index: 0, startMinutes: 8 * 60, endMinutes: 10 * 60 + 15, label: "08:00 - 10:15" },
  { index: 1, startMinutes: 10 * 60 + 30, endMinutes: 12 * 60 + 45, label: "10:30 - 12:45" },
  { index: 2, startMinutes: 13 * 60 + 30, endMinutes: 15 * 60 + 45, label: "13:30 - 15:45" },
  { index: 3, startMinutes: 16 * 60, endMinutes: 18 * 60 + 15, label: "16:00 - 18:15" },
  { index: 4, startMinutes: 18 * 60 + 30, endMinutes: 20 * 60 + 45, label: "18:30 - 20:45" },
];

export function getBlocksInWindow(
  windowStartMinutes: number,
  windowEndMinutes: number
): ScheduleTimeBlock[] {
  return STANDARD_SCHEDULE_BLOCKS.filter(
    (block) => block.endMinutes > windowStartMinutes && block.startMinutes < windowEndMinutes
  );
}

export function isBlockFree(block: ScheduleTimeBlock, occupied: TimeInterval[]): boolean {
  return !occupied.some((interval) =>
    overlapsMinutes(block.startMinutes, block.endMinutes, interval.startMinutes, interval.endMinutes)
  );
}

export function computeFreeBlocks(
  occupied: TimeInterval[],
  windowStartMinutes: number,
  windowEndMinutes: number
): ScheduleTimeBlock[] {
  return getBlocksInWindow(windowStartMinutes, windowEndMinutes).filter((block) =>
    isBlockFree(block, occupied)
  );
}

export function findBlockByStartMinutes(startMinutes: number): ScheduleTimeBlock | undefined {
  return STANDARD_SCHEDULE_BLOCKS.find((block) => block.startMinutes === startMinutes);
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
