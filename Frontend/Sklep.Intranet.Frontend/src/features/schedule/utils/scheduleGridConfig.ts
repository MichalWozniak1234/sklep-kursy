export const DEFAULT_SCHEDULE_GRID_HOUR_START = 7;
export const DEFAULT_SCHEDULE_GRID_HOUR_END = 22;

export function parseScheduleGridHour(raw: string | undefined, fallback: number): number {
  if (raw === undefined) {
    return fallback;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return fallback;
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed)) {
    return fallback;
  }

  return parsed;
}

function normalizeHourRange(
  hourStart: number,
  hourEnd: number
): { hourStart: number; hourEnd: number } {
  const normalizedStart = Math.max(0, Math.min(hourStart, 23));
  const normalizedEnd = Math.max(1, Math.min(hourEnd, 24));

  if (normalizedEnd <= normalizedStart) {
    return {
      hourStart: DEFAULT_SCHEDULE_GRID_HOUR_START,
      hourEnd: DEFAULT_SCHEDULE_GRID_HOUR_END,
    };
  }

  return {
    hourStart: normalizedStart,
    hourEnd: normalizedEnd,
  };
}

export function getDefaultScheduleGridHours(): { hourStart: number; hourEnd: number } {
  return {
    hourStart: DEFAULT_SCHEDULE_GRID_HOUR_START,
    hourEnd: DEFAULT_SCHEDULE_GRID_HOUR_END,
  };
}

export interface ScheduleGridAxis {
  hourStart: number;
  hourEnd: number;
  axisStartMinutes: number;
  axisEndMinutes: number;
  totalHours: number;
  totalMinutes: number;
  pxPerMinute: number;
  hourHeight: number;
  gridBodyHeight: number;
}

export function buildScheduleGridAxis(hourStart: number, hourEnd: number): ScheduleGridAxis {
  const normalized = normalizeHourRange(hourStart, hourEnd);
  const axisStartMinutes = normalized.hourStart * 60;
  const axisEndMinutes = normalized.hourEnd * 60;
  const totalHours = normalized.hourEnd - normalized.hourStart;
  const totalMinutes = axisEndMinutes - axisStartMinutes;
  const pxPerMinute = 0.8;
  const hourHeight = 60 * pxPerMinute;

  return {
    hourStart: normalized.hourStart,
    hourEnd: normalized.hourEnd,
    axisStartMinutes,
    axisEndMinutes,
    totalHours,
    totalMinutes,
    pxPerMinute,
    hourHeight,
    gridBodyHeight: totalMinutes * pxPerMinute,
  };
}
