import type { ScheduleGridAxis } from "@/features/schedule/utils/scheduleGridConfig";
import {
  computeFreeBlocks,
  getBlocksInWindow,
  type ScheduleTimeBlock,
} from "@/features/schedule/utils/scheduleBlockHours";
import { normalizeDateOnlyKey } from "@/features/schedule/utils/scheduleDateKey";
import { formatDayKey, formatUtcCalendarDayKey } from "@/features/schedule/utils/scheduleGridLayout";
import {
  STATUS_CANCELLED,
  STATUS_RESCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";

export const SLOT_STEP_MINUTES = 15;

export interface TimeInterval {
  startMinutes: number;
  endMinutes: number;
}

export interface DaySlot {
  startMinutes: number;
  endMinutes: number;
  label: string;
}

export interface MeetingIntervalSource {
  startAt: string;
  endAt: string;
  status: number;
  roomId?: number;
  lecturerId?: number;
  serverId?: number | null;
  key?: string;
}

export function parseTimeToMinutes(time: string): number {
  const parts = time.trim().split(":");
  const hours = Number(parts[0] ?? 0);
  const minutes = Number(parts[1] ?? 0);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return 0;
  }
  return hours * 60 + minutes;
}

export function formatMinutesLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function dateKeyFromIso(iso: string): string {
  const date = new Date(iso);
  return formatDayKey(date);
}

export function meetingsOnDateKey(
  meetings: MeetingIntervalSource[],
  dateKey: string
): MeetingIntervalSource[] {
  return meetings.filter((meeting) => {
    const start = new Date(meeting.startAt);
    if (!Number.isFinite(start.getTime())) {
      return false;
    }
    const localKey = formatDayKey(start);
    const utcKey = formatUtcCalendarDayKey(start);
    return localKey === dateKey || utcKey === dateKey;
  });
}

function isActiveMeeting(meeting: MeetingIntervalSource): boolean {
  return meeting.status !== STATUS_CANCELLED && meeting.status !== STATUS_RESCHEDULED;
}

function getMinutesInDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function mergeIntervals(intervals: TimeInterval[]): TimeInterval[] {
  if (intervals.length === 0) {
    return [];
  }

  const sorted = [...intervals].sort((a, b) => a.startMinutes - b.startMinutes);
  const merged: TimeInterval[] = [sorted[0]!];

  for (let index = 1; index < sorted.length; index += 1) {
    const current = sorted[index]!;
    const last = merged[merged.length - 1]!;
    if (current.startMinutes <= last.endMinutes) {
      last.endMinutes = Math.max(last.endMinutes, current.endMinutes);
    } else {
      merged.push({ ...current });
    }
  }

  return merged;
}

export function computeOccupiedIntervals(
  meetings: MeetingIntervalSource[],
  axisStartMinutes: number,
  axisEndMinutes: number
): TimeInterval[] {
  const raw: TimeInterval[] = [];

  for (const meeting of meetings) {
    if (!isActiveMeeting(meeting)) {
      continue;
    }

    const start = new Date(meeting.startAt);
    const end = new Date(meeting.endAt);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
      continue;
    }

    const startMinutes = Math.max(axisStartMinutes, getMinutesInDay(start));
    const endMinutes = Math.min(axisEndMinutes, getMinutesInDay(end));
    if (endMinutes > startMinutes) {
      raw.push({ startMinutes, endMinutes });
    }
  }

  return mergeIntervals(raw);
}

export function computeFreeSlots(
  occupied: TimeInterval[],
  windowStart: number,
  windowEnd: number,
  durationMinutes: number,
  stepMinutes = SLOT_STEP_MINUTES
): DaySlot[] {
  if (durationMinutes <= 0 || windowEnd <= windowStart) {
    return [];
  }

  const freeSlots: DaySlot[] = [];
  const gaps: TimeInterval[] = [];
  let cursor = windowStart;

  for (const block of occupied) {
    if (block.startMinutes > cursor) {
      gaps.push({ startMinutes: cursor, endMinutes: block.startMinutes });
    }
    cursor = Math.max(cursor, block.endMinutes);
  }

  if (cursor < windowEnd) {
    gaps.push({ startMinutes: cursor, endMinutes: windowEnd });
  }

  for (const gap of gaps) {
    for (
      let start = gap.startMinutes;
      start + durationMinutes <= gap.endMinutes;
      start += stepMinutes
    ) {
      const end = start + durationMinutes;
      freeSlots.push({
        startMinutes: start,
        endMinutes: end,
        label: `${formatMinutesLabel(start)} - ${formatMinutesLabel(end)}`,
      });
    }
  }

  return freeSlots;
}

export function computeDaySlots(args: {
  dateKey: string;
  meetings: MeetingIntervalSource[];
  axis: ScheduleGridAxis;
  preferredStartMinutes: number;
  preferredEndMinutes: number;
  durationMinutes: number;
}): { occupied: TimeInterval[]; freeSlots: DaySlot[] } {
  const dayMeetings = meetingsOnDateKey(args.meetings, args.dateKey);
  const occupied = computeOccupiedIntervals(
    dayMeetings,
    args.axis.axisStartMinutes,
    args.axis.axisEndMinutes
  );
  const windowStart = Math.max(args.axis.axisStartMinutes, args.preferredStartMinutes);
  const windowEnd = Math.min(args.axis.axisEndMinutes, args.preferredEndMinutes);
  const freeSlots = computeFreeSlots(occupied, windowStart, windowEnd, args.durationMinutes);

  return { occupied, freeSlots };
}

export function computeDayBlockAvailability(args: {
  dateKey: string;
  meetings: MeetingIntervalSource[];
  axis: ScheduleGridAxis;
  preferredStartMinutes: number;
  preferredEndMinutes: number;
  standardBlocks: ScheduleTimeBlock[];
}): { occupied: TimeInterval[]; blocks: ScheduleTimeBlock[]; freeBlocks: ScheduleTimeBlock[] } {
  const dayMeetings = meetingsOnDateKey(args.meetings, args.dateKey);
  const occupied = computeOccupiedIntervals(
    dayMeetings,
    args.axis.axisStartMinutes,
    args.axis.axisEndMinutes
  );
  const windowStart = Math.max(args.axis.axisStartMinutes, args.preferredStartMinutes);
  const windowEnd = Math.min(args.axis.axisEndMinutes, args.preferredEndMinutes);
  const blocks = getBlocksInWindow(args.standardBlocks, windowStart, windowEnd);
  const freeBlocks = computeFreeBlocks(args.standardBlocks, occupied, windowStart, windowEnd);

  return { occupied, blocks, freeBlocks };
}

export function overlapsMinutes(
  startMinutes: number,
  endMinutes: number,
  blockStart: number,
  blockEnd: number
): boolean {
  return startMinutes < blockEnd && blockStart < endMinutes;
}

export function isSlotFree(
  startMinutes: number,
  endMinutes: number,
  occupied: TimeInterval[]
): boolean {
  return !occupied.some((block) =>
    overlapsMinutes(startMinutes, endMinutes, block.startMinutes, block.endMinutes)
  );
}

export function dateTimeFromDateKeyAndMinutes(dateKey: string, startMinutes: number): Date {
  const normalizedKey = normalizeDateOnlyKey(dateKey) ?? dateKey.split("T")[0] ?? dateKey;
  const [year, month, day] = normalizedKey.split("-").map(Number);
  const date = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1, 0, 0, 0, 0);
  date.setHours(Math.floor(startMinutes / 60), startMinutes % 60, 0, 0);
  return date;
}
