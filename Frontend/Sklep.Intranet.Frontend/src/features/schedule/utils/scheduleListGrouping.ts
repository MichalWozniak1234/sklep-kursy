import type { ScheduleDraftRow } from "@/features/schedule/types/schedule";

export interface ScheduleDayGroup {
  dateKey: string;
  rows: ScheduleDraftRow[];
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function toScheduleDateKey(startIso: string): string {
  const date = new Date(startIso);
  if (!Number.isFinite(date.getTime())) {
    return "";
  }

  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function groupScheduleRowsByDate(rows: ScheduleDraftRow[]): ScheduleDayGroup[] {
  const groups = new Map<string, ScheduleDraftRow[]>();

  for (const row of rows) {
    const dateKey = toScheduleDateKey(row.startAt);
    const bucket = groups.get(dateKey);
    if (bucket) {
      bucket.push(row);
    } else {
      groups.set(dateKey, [row]);
    }
  }

  return [...groups.entries()]
    .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey))
    .map(([dateKey, groupRows]) => ({ dateKey, rows: groupRows }));
}
