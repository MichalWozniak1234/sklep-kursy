import { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import {
  buildCandidateDates,
  formatDateOnlyLabel,
  normalizeDateRange,
  parseDateOnlyKeyPublic,
  resolveIncludedDates,
  toDateOnlyKeyFromDate,
} from "@/features/time-grids/utils/timeGridRangeDates";

const WEEKDAY_LABELS = ["Pn", "Wt", "Sr", "Cz", "Pt", "So", "Nd"];

interface TimeGridRangeDatesPickerProps {
  allowedDays: string[];
  bounds?: { minDate: string; maxDate: string } | null;
  disabled?: boolean;
  endDate: string;
  includedDates: string[];
  onChange: (value: { startDate: string; endDate: string; includedDates: string[] }) => void;
  showSubGridHint?: boolean;
  startDate: string;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1, 0, 0, 0, 0);
}

function buildMonthCells(monthAnchor: Date): { key: string; date: Date; inMonth: boolean }[] {
  const year = monthAnchor.getFullYear();
  const month = monthAnchor.getMonth();
  const firstOfMonth = new Date(year, month, 1, 0, 0, 0, 0);
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - mondayOffset, 0, 0, 0, 0);
  const cells: { key: string; date: Date; inMonth: boolean }[] = [];

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    cells.push({
      key: toDateOnlyKeyFromDate(date),
      date,
      inMonth: date.getMonth() === month,
    });
  }

  return cells;
}

function monthTitle(date: Date): string {
  const label = date.toLocaleDateString("pl-PL", { month: "long", year: "numeric" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export default function TimeGridRangeDatesPicker({
  allowedDays,
  bounds = null,
  disabled = false,
  endDate,
  includedDates,
  onChange,
  showSubGridHint = false,
  startDate,
}: TimeGridRangeDatesPickerProps) {
  const normalizedRange = normalizeDateRange(startDate, endDate);
  const candidateDates = useMemo(
    () => buildCandidateDates(normalizedRange.startDate, normalizedRange.endDate, allowedDays),
    [allowedDays, normalizedRange.endDate, normalizedRange.startDate]
  );
  const effectiveIncludedDates = useMemo(
    () => resolveIncludedDates(includedDates, candidateDates),
    [candidateDates, includedDates]
  );
  const selectedSet = useMemo(() => new Set(effectiveIncludedDates), [effectiveIncludedDates]);

  const initialMonth = normalizedRange.startDate
    ? parseDateOnlyKeyPublic(normalizedRange.startDate)
    : bounds
      ? parseDateOnlyKeyPublic(bounds.minDate)
      : new Date();

  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(initialMonth));
  const [draftFromKey, setDraftFromKey] = useState(normalizedRange.startDate);
  const [draftToKey, setDraftToKey] = useState(normalizedRange.endDate);
  const [awaitingEnd, setAwaitingEnd] = useState(false);

  useEffect(() => {
    const nextRange = normalizeDateRange(startDate, endDate);
    setDraftFromKey(nextRange.startDate);
    setDraftToKey(nextRange.endDate);
    if (nextRange.startDate) {
      setVisibleMonth(startOfMonth(parseDateOnlyKeyPublic(nextRange.startDate)));
    }
  }, [endDate, startDate]);

  const draftRange = normalizeDateRange(draftFromKey, draftToKey);
  const monthCells = useMemo(() => buildMonthCells(visibleMonth), [visibleMonth]);

  const isDayDisabled = (dayKey: string) => {
    if (!bounds) {
      return false;
    }
    return dayKey < bounds.minDate || dayKey > bounds.maxDate;
  };

  const isDayInRange = (dayKey: string) => {
    if (!draftRange.startDate || !draftRange.endDate) {
      return false;
    }
    return dayKey >= draftRange.startDate && dayKey <= draftRange.endDate;
  };

  const isCandidateDay = (dayKey: string) => candidateDates.includes(dayKey);

  const applyRange = (fromKey: string, toKey: string, nextIncludedDates: string[]) => {
    const nextRange = normalizeDateRange(fromKey, toKey);
    onChange({
      startDate: nextRange.startDate,
      endDate: nextRange.endDate,
      includedDates: nextIncludedDates,
    });
  };

  const handleDayClick = (dayKey: string) => {
    if (disabled || isDayDisabled(dayKey)) {
      return;
    }

    if (awaitingEnd) {
      const nextRange = normalizeDateRange(draftFromKey, dayKey);
      const nextCandidates = buildCandidateDates(nextRange.startDate, nextRange.endDate, allowedDays);
      setDraftFromKey(nextRange.startDate);
      setDraftToKey(nextRange.endDate);
      setAwaitingEnd(false);
      applyRange(nextRange.startDate, nextRange.endDate, [...nextCandidates]);
      return;
    }

    if (isCandidateDay(dayKey) && isDayInRange(dayKey)) {
      const nextIncluded = selectedSet.has(dayKey)
        ? effectiveIncludedDates.filter((value) => value !== dayKey)
        : [...effectiveIncludedDates, dayKey];
      applyRange(draftRange.startDate, draftRange.endDate, nextIncluded);
      return;
    }

    setDraftFromKey(dayKey);
    setDraftToKey(dayKey);
    setAwaitingEnd(true);
  };

  const handleSelectAll = () => {
    if (disabled || candidateDates.length === 0) {
      return;
    }
    applyRange(draftRange.startDate, draftRange.endDate, [...candidateDates]);
  };

  const handleClearSelection = () => {
    if (disabled || candidateDates.length === 0) {
      return;
    }
    applyRange(draftRange.startDate, draftRange.endDate, []);
  };

  return (
    <div className="time-grid-range-dates-picker">
      <div className="time-grid-range-dates-picker__header">
        <span>Zakres i wybrane dni</span>
        <div className="time-grid-range-dates-picker__actions">
          <button disabled={disabled || candidateDates.length === 0} onClick={handleSelectAll} type="button">
            Zaznacz wszystkie
          </button>
          <button disabled={disabled || candidateDates.length === 0} onClick={handleClearSelection} type="button">
            Odznacz wszystkie
          </button>
        </div>
      </div>

      <p className="time-grid-range-dates-picker__hint">
        {awaitingEnd
          ? "Kliknij date konca zakresu."
          : "Kliknij date poczatku, potem konca. Nastepnie mozesz odznaczac pojedyncze dni."}
        {showSubGridHint ? " W podsiatce zawez wybrane dni z zakresu nadrzednego." : ""}
      </p>

      <div className="time-grid-range-dates-picker__summary">
        <div className="time-grid-range-summary-card">
          <span>Od</span>
          <strong>{formatDateOnlyLabel(draftRange.startDate)}</strong>
        </div>
        <div className="time-grid-range-summary-card">
          <span>Do</span>
          <strong>{formatDateOnlyLabel(draftRange.endDate)}</strong>
        </div>
        <div className="time-grid-range-summary-card time-grid-range-summary-card--accent">
          <span>Dni</span>
          <strong>
            {effectiveIncludedDates.length}/{candidateDates.length || 0}
          </strong>
        </div>
      </div>

      <div className="time-grid-range-calendar">
        <div className="time-grid-range-calendar__toolbar">
          <Button
            disabled={disabled}
            onClick={() => setVisibleMonth((current) => addMonths(current, -1))}
            type="button"
            variant="secondary"
          >
            ‹
          </Button>
          <strong className="time-grid-range-calendar__title">{monthTitle(visibleMonth)}</strong>
          <Button
            disabled={disabled}
            onClick={() => setVisibleMonth((current) => addMonths(current, 1))}
            type="button"
            variant="secondary"
          >
            ›
          </Button>
        </div>

        <div className="time-grid-range-calendar__weekdays" aria-hidden>
          {WEEKDAY_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="time-grid-range-calendar__grid" role="grid">
          {monthCells.map((cell) => {
            const dayDisabled = isDayDisabled(cell.key);
            const inRange = isDayInRange(cell.key);
            const isStart = cell.key === draftRange.startDate;
            const isEnd = cell.key === draftRange.endDate;
            const isCandidate = isCandidateDay(cell.key);
            const isSelected = isCandidate && selectedSet.has(cell.key);

            return (
              <button
                aria-label={formatDateOnlyLabel(cell.key)}
                aria-pressed={inRange || isSelected}
                className={[
                  "time-grid-range-calendar__day",
                  !cell.inMonth ? "is-outside" : "",
                  dayDisabled ? "is-disabled" : "",
                  inRange ? "is-in-range" : "",
                  isStart ? "is-range-start" : "",
                  isEnd ? "is-range-end" : "",
                  isCandidate ? "is-candidate" : "",
                  isSelected ? "is-selected-day" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                disabled={disabled || dayDisabled}
                key={cell.key}
                onClick={() => handleDayClick(cell.key)}
                type="button"
              >
                {cell.date.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
