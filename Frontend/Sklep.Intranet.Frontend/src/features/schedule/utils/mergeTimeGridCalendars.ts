import type { ScheduleMeetingDto } from "@/features/schedule/types/schedule";
import { parseDateOnlyLocal } from "@/features/schedule/utils/scheduleGridColumns";
import type {
  TimeGridCalendarColumnDto,
  TimeGridCalendarDto,
} from "@/features/time-grids/types/timeGrid";

function calendarDateOnlyKey(dateIso: string): string {
  return dateIso.split("T")[0] ?? dateIso;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDayHeader(date: Date): string {
  const label = date.toLocaleDateString("pl-PL", { weekday: "short" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatDayDate(date: Date): string {
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}`;
}

/** Unikalne tokeny zakresów (lacznik „ • "), takze gdy previous juz laczy kilka. */
function joinDistinctLabels(previous: string, next: string): string {
  const splitParts = (s: string): string[] =>
    s
      .split("•")
      .map((p) => p.trim())
      .filter(Boolean);

  const merged = [...new Set([...splitParts(previous), ...splitParts(next)])];
  return merged.join(" • ");
}

/**
 * Lista scalona: dla kazdego meeting.id pozostaje pierwszy rekord (np. przy zlaczeniu kilku odpowiedzi API).
 */
export function dedupeMeetingsById<T extends Pick<ScheduleMeetingDto, "id">>(meetings: T[]): T[] {
  const map = new Map<number, T>();
  for (const m of meetings) {
    if (!map.has(m.id)) {
      map.set(m.id, m);
    }
  }
  return [...map.values()];
}

function buildMergedDayLabel(day: Date, rangeDetail: string | null): string {
  const base = `${formatDayHeader(day)} ${formatDayDate(day)}`;
  if (rangeDetail) {
    return `${base} (${rangeDetail})`;
  }
  return base;
}

/**
 * Scala kolumny kalendarza z kilku widoków semestralnych siatek.
 * Jedna fiszka na konkretny dzien kalendarza (Ta sama data = jedna kolumna).
 */
export function mergeCalendarColumns(calendars: TimeGridCalendarDto[]): TimeGridCalendarColumnDto[] {
  const sorted = [...calendars].sort((a, b) => a.timeGridId - b.timeGridId);

  type Acc = {
    canonicalDateKey: string;
    column: TimeGridCalendarColumnDto;
  };

  const byKey = new Map<string, Acc>();

  for (const cal of sorted) {
    const cols = cal.columns ?? [];
    for (const col of cols) {
      const dateKey = calendarDateOnlyKey(col.date);
      const rn = col.rangeName?.trim() ?? "";
      const existing = byKey.get(dateKey);
      if (!existing) {
        byKey.set(dateKey, {
          canonicalDateKey: dateKey,
          column: {
            ...col,
            date: `${dateKey}T00:00:00`,
            label: buildMergedDayLabel(parseDateOnlyLocal(dateKey), rn || null),
            rangeName: rn || "",
          },
        });
        continue;
      }

      const mergedRangeLabel = rn
        ? joinDistinctLabels(existing.column.rangeName?.trim() ?? "", rn)
        : existing.column.rangeName ?? "";
      existing.column.rangeName = mergedRangeLabel;
      existing.column.label = buildMergedDayLabel(
        parseDateOnlyLocal(existing.canonicalDateKey),
        mergedRangeLabel ? mergedRangeLabel : null
      );
    }
  }

  return [...byKey.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value.column);
}

export function buildSyntheticMergedCalendarPayload(
  calendars: TimeGridCalendarDto[],
  mergedColumns: TimeGridCalendarColumnDto[]
): Pick<
  TimeGridCalendarDto,
  "timeGridId" | "timeGridName" | "semesterId" | "semesterName" | "effectiveRules" | "columns" | "message"
> {
  const primary = calendars[0]!;
  const names = calendars.map((c) => c.timeGridName).filter(Boolean);
  const uniqNames = [...new Set(names)];
  const timeGridName =
    uniqNames.length <= 1
      ? (uniqNames[0] ?? primary.timeGridName)
      : `Siatki: ${uniqNames.join(", ")}`;

  const messages = calendars.map((c) => (c.message ?? "").trim()).filter(Boolean);
  const uniqMessages = [...new Set(messages)];

  return {
    timeGridId: primary.timeGridId,
    timeGridName,
    semesterId: primary.semesterId,
    semesterName: primary.semesterName,
    effectiveRules: primary.effectiveRules,
    columns: mergedColumns,
    message: uniqMessages.length ? uniqMessages.join(" | ") : "",
  };
}
