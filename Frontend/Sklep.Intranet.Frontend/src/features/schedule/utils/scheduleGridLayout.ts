import type { ScheduleDraftRow } from "@/features/schedule/types/schedule";

export interface PlacedScheduleRow {
  row: ScheduleDraftRow;
  lane: number;
  totalLanes: number;
  startMs: number;
  endMs: number;
}

interface IndexedScheduleRow {
  row: ScheduleDraftRow;
  order: number;
  startMs: number;
  endMs: number;
}

function getStartMs(row: ScheduleDraftRow): number {
  const t = new Date(row.startAt).getTime();
  return Number.isFinite(t) ? t : Number.MAX_SAFE_INTEGER;
}

function getEndMs(row: ScheduleDraftRow): number {
  const t = new Date(row.endAt).getTime();
  return Number.isFinite(t) ? t : Number.MIN_SAFE_INTEGER;
}

/**
 * First-fit ukladanie spotkan w pasy w obrebie pojedynczego dnia.
 *
 * Dla kazdej grupy wzajemnie nakladajacych sie spotkan obliczamy lokalna
 * liczbe pasow ("totalLanes"), zeby pojedyncza chwilowa kolizja w dniu
 * nie zwezala wszystkich pozostalych kafelkow do polowy szerokosci.
 *
 * W samej grupie uzywamy stabilnej kolejnosci z listy wejsciowej, a nie
 * ponownego sortowania po startAt. Dzieki temu po przesunieciu jednego
 * kafelka o 15 minut nie zamienia sie on wizualnie pasem z sasiadem.
 */
export function placeIntoLanes(rows: ScheduleDraftRow[]): PlacedScheduleRow[] {
  if (rows.length === 0) {
    return [];
  }

  const indexed = rows.map<IndexedScheduleRow>((row, order) => ({
    row,
    order,
    startMs: getStartMs(row),
    endMs: getEndMs(row),
  }));

  const sorted = [...indexed].sort((a, b) => {
    const byStart = a.startMs - b.startMs;
    if (byStart !== 0) {
      return byStart;
    }
    const byEnd = a.endMs - b.endMs;
    if (byEnd !== 0) {
      return byEnd;
    }
    return a.order - b.order;
  });

  const groups: IndexedScheduleRow[][] = [];
  let currentGroup: IndexedScheduleRow[] = [];
  let groupMaxEnd = -Infinity;

  for (const item of sorted) {
    if (item.startMs >= groupMaxEnd && currentGroup.length > 0) {
      groups.push(currentGroup);
      currentGroup = [];
    }

    currentGroup.push(item);
    if (item.endMs > groupMaxEnd || currentGroup.length === 1) {
      groupMaxEnd = item.endMs;
    }
  }

  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  const result: PlacedScheduleRow[] = [];
  for (const group of groups) {
    const laneEnds: number[] = [];
    const placedGroup = [...group]
      .sort((a, b) => a.order - b.order)
      .map((item) => {
        let lane = laneEnds.findIndex((end) => end <= item.startMs);
        if (lane === -1) {
          lane = laneEnds.length;
          laneEnds.push(item.endMs);
        } else {
          laneEnds[lane] = item.endMs;
        }

        return {
          row: item.row,
          lane,
          startMs: item.startMs,
          endMs: item.endMs,
        };
      });

    const totalLanes = placedGroup.reduce((max, placed) => {
      if (placed.lane + 1 > max) {
        return placed.lane + 1;
      }
      return max;
    }, 0);

    for (const placed of placedGroup) {
      result.push({ ...placed, totalLanes });
    }
  }

  return result;
}

export function formatDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Dzień kalendarzowy wg UTC — gdy rozjezdza sie z lokalnym, kafelek nadal trafia pod kolumnę DateOnly z backendu. */
export function formatUtcCalendarDayKey(date: Date): string {
  const y = date.getUTCFullYear();
  const mo = String(date.getUTCMonth() + 1).padStart(2, "0");
  const da = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${mo}-${da}`;
}

export function groupRowsByDay(
  rows: ScheduleDraftRow[],
  days: Date[]
): Map<string, ScheduleDraftRow[]> {
  const byDay = new Map<string, ScheduleDraftRow[]>();
  for (const day of days) {
    byDay.set(formatDayKey(day), []);
  }
  for (const row of rows) {
    const start = new Date(row.startAt);
    if (!Number.isFinite(start.getTime())) {
      continue;
    }
    const variants = [...new Set([formatDayKey(start), formatUtcCalendarDayKey(start)])];
    for (const key of variants) {
      const bucket = byDay.get(key);
      if (bucket) {
        bucket.push(row);
        break;
      }
    }
  }
  return byDay;
}

export function buildWeekDays(weekStart: Date): Date[] {
  const base = new Date(weekStart);
  base.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, index) => {
    const d = new Date(base);
    d.setDate(base.getDate() + index);
    return d;
  });
}
