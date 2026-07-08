export const EXPLICIT_EMPTY_INCLUDED_DATES = "__none__";

export function splitDateCsv(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function joinDateCsv(values: string[]): string {
  return [...values].sort((left, right) => left.localeCompare(right)).join(", ");
}

export function isExplicitEmptyIncludedDates(dates: string[]): boolean {
  return dates.length === 1 && dates[0] === EXPLICIT_EMPTY_INCLUDED_DATES;
}

export function isStoredExplicitEmptyIncludedDates(stored: string): boolean {
  return stored.trim() === EXPLICIT_EMPTY_INCLUDED_DATES;
}

export function markExplicitEmptyIncludedDates(): string[] {
  return [EXPLICIT_EMPTY_INCLUDED_DATES];
}

export function fromStoredIncludedDates(stored: string): string[] {
  if (isStoredExplicitEmptyIncludedDates(stored)) {
    return markExplicitEmptyIncludedDates();
  }

  return splitDateCsv(stored);
}

export function toStoredIncludedDates(
  raw: string[],
  resolved: string[],
  candidates: string[]
): string {
  if (isExplicitEmptyIncludedDates(raw)) {
    return EXPLICIT_EMPTY_INCLUDED_DATES;
  }

  if (resolved.length === 0) {
    return "";
  }

  if (resolved.length === candidates.length && candidates.length > 0) {
    return "";
  }

  return joinDateCsv(resolved);
}

function parseDateOnlyKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year!, month! - 1, day!, 0, 0, 0, 0);
}

function toDateOnlyKey(date: Date): string {
  const pad2 = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function toBusinessDayNumber(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

export function parseAllowedDayNumbers(allowedDays: string[]): Set<number> {
  return new Set(
    allowedDays
      .map((value) => Number(String(value).trim()))
      .filter((day) => Number.isFinite(day) && day >= 1 && day <= 7)
  );
}

export function buildCandidateDates(
  startDate: string,
  endDate: string,
  allowedDays: string[]
): string[] {
  if (!startDate || !endDate || startDate > endDate || allowedDays.length === 0) {
    return [];
  }

  const allowedDaySet = parseAllowedDayNumbers(allowedDays);
  if (allowedDaySet.size === 0) {
    return [];
  }

  const from = parseDateOnlyKey(startDate);
  const to = parseDateOnlyKey(endDate);
  const result: string[] = [];
  const cursor = new Date(from);

  while (cursor.getTime() <= to.getTime()) {
    if (allowedDaySet.has(toBusinessDayNumber(cursor))) {
      result.push(toDateOnlyKey(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

export function resolveIncludedDates(includedDates: string[], candidates: string[]): string[] {
  if (candidates.length === 0) {
    return [];
  }

  if (isExplicitEmptyIncludedDates(includedDates)) {
    return [];
  }

  if (includedDates.length === 0) {
    return [...candidates];
  }

  const candidateSet = new Set(candidates);
  const resolved = includedDates.filter((dateKey) => candidateSet.has(dateKey));
  return resolved.length > 0 ? resolved : [...candidates];
}

export function syncIncludedDatesForCandidates(
  includedDates: string[],
  previousStart: string,
  previousEnd: string,
  nextStart: string,
  nextEnd: string,
  allowedDays: string[]
): string[] {
  if (isExplicitEmptyIncludedDates(includedDates)) {
    return markExplicitEmptyIncludedDates();
  }

  const nextCandidates = buildCandidateDates(nextStart, nextEnd, allowedDays);
  if (nextCandidates.length === 0) {
    return [];
  }

  const previousCandidates = buildCandidateDates(previousStart, previousEnd, allowedDays);
  const hadAllSelected =
    includedDates.length === 0 ||
    (previousCandidates.length > 0 && includedDates.length >= previousCandidates.length);

  if (hadAllSelected) {
    return [...nextCandidates];
  }

  const nextSet = new Set(nextCandidates);
  const kept = includedDates.filter((dateKey) => nextSet.has(dateKey));
  return kept.length > 0 ? kept : [...nextCandidates];
}

export function formatIncludedDateLabel(dateKey: string): string {
  const date = parseDateOnlyKey(dateKey);
  const weekday = date.toLocaleDateString("pl-PL", { weekday: "short" });
  const label = `${weekday} ${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}`;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatSelectedDayChipParts(dateKey: string): { weekday: string; date: string } {
  const date = parseDateOnlyKey(dateKey);
  const weekday = date.toLocaleDateString("pl-PL", { weekday: "short" });
  return {
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1).replace(".", ""),
    date: formatDateOnlyLabel(dateKey),
  };
}

export function toDateOnlyKeyFromDate(date: Date): string {
  return toDateOnlyKey(date);
}

export function parseDateOnlyKeyPublic(key: string): Date {
  return parseDateOnlyKey(key);
}

export function formatDateOnlyLabel(dateKey: string): string {
  if (!dateKey) {
    return "-";
  }

  const [year, month, day] = dateKey.split("-");
  return `${day}.${month}.${year}`;
}

export function normalizeDateRange(startDate: string, endDate: string): { startDate: string; endDate: string } {
  if (!startDate || !endDate) {
    return { startDate, endDate };
  }

  if (startDate <= endDate) {
    return { startDate, endDate };
  }

  return { startDate: endDate, endDate: startDate };
}

export function isDateKeyAllowedForGrid(dateKey: string, allowedDays: string[]): boolean {
  if (!dateKey) {
    return false;
  }

  if (allowedDays.length === 0) {
    return true;
  }

  const allowedDaySet = parseAllowedDayNumbers(allowedDays);
  if (allowedDaySet.size === 0) {
    return true;
  }

  return allowedDaySet.has(toBusinessDayNumber(parseDateOnlyKey(dateKey)));
}

export function buildRangeFromSelectedDays(
  selectedDays: string[],
  allowedDays: string[]
): { startDate: string; endDate: string; includedDates: string[] } | null {
  const uniqueDays = [...new Set(selectedDays.filter(Boolean))].sort((left, right) =>
    left.localeCompare(right)
  );
  if (uniqueDays.length === 0) {
    return null;
  }

  const validDays = uniqueDays.filter((dateKey) => isDateKeyAllowedForGrid(dateKey, allowedDays));
  if (validDays.length === 0) {
    return null;
  }

  const startDate = validDays[0]!;
  const endDate = validDays[validDays.length - 1]!;
  if (validDays.length === 1) {
    return { startDate, endDate, includedDates: [] };
  }

  const candidates = buildCandidateDates(startDate, endDate, allowedDays);
  const validDaySet = new Set(validDays);
  const allCandidatesSelected =
    candidates.length > 0 && candidates.every((dateKey) => validDaySet.has(dateKey));

  if (allCandidatesSelected) {
    return { startDate, endDate, includedDates: [] };
  }

  return { startDate, endDate, includedDates: validDays };
}

export function collectValidSingleDays(
  dayRows: string[],
  allowedDays: string[],
  bounds?: { minDate: string; maxDate: string } | null
): { validDays: string[]; error: string | null } {
  const filledRows = dayRows.filter(Boolean);
  if (filledRows.length === 0) {
    return { validDays: [], error: "Dodaj co najmniej jeden dzien." };
  }

  if (filledRows.length !== new Set(filledRows).size) {
    return { validDays: [], error: "Lista zawiera powtarzajace sie daty." };
  }

  for (const dayKey of filledRows) {
    if (bounds && (dayKey < bounds.minDate || dayKey > bounds.maxDate)) {
      return {
        validDays: [],
        error: `Data ${formatDateOnlyLabel(dayKey)} jest poza zakresem semestru.`,
      };
    }

    if (!isDateKeyAllowedForGrid(dayKey, allowedDays)) {
      return {
        validDays: [],
        error:
          allowedDays.length === 0
            ? "Najpierw wybierz dozwolone dni tygodnia w sekcji powyzej."
            : `Dzien ${formatDateOnlyLabel(dayKey)} nie pasuje do dozwolonych dni tygodnia.`,
      };
    }
  }

  return { validDays: [...filledRows].sort((left, right) => left.localeCompare(right)), error: null };
}
