import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Button from "@/components/ui/Button";
import {
  SCHEDULE_VIEW_RANGE_MAX_DAYS,
  clampDateKeyToBounds,
  countDaysInclusive,
  formatScheduleDateLabel,
  formatScheduleRangeLabel,
  getDefaultViewRangeForSemester,
  normalizeViewRange,
  parseDateOnlyKey,
  toDateOnlyKey,
} from "@/features/schedule/utils/scheduleDateRange";
import type { Semester } from "@/features/semesters/types/semester";

interface ScheduleDateRangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (from: Date, to: Date) => void;
  rangeFrom: Date;
  rangeTo: Date;
  semester: Semester | null;
}

const WEEKDAY_LABELS = ["Pn", "Wt", "Sr", "Cz", "Pt", "So", "Nd"];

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
      key: toDateOnlyKey(date),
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

export default function ScheduleDateRangeModal({
  isOpen,
  onClose,
  onApply,
  rangeFrom,
  rangeTo,
  semester,
}: ScheduleDateRangeModalProps) {
  const bounds = useMemo(
    () =>
      semester
        ? {
            minDate: semester.startDate.slice(0, 10),
            maxDate: semester.endDate.slice(0, 10),
          }
        : null,
    [semester]
  );

  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(rangeFrom));
  const [draftFromKey, setDraftFromKey] = useState(() => toDateOnlyKey(rangeFrom));
  const [draftToKey, setDraftToKey] = useState(() => toDateOnlyKey(rangeTo));
  const [awaitingEnd, setAwaitingEnd] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const normalized = normalizeViewRange(rangeFrom, rangeTo);
    setDraftFromKey(toDateOnlyKey(normalized.from));
    setDraftToKey(toDateOnlyKey(normalized.to));
    setVisibleMonth(startOfMonth(normalized.from));
    setAwaitingEnd(false);
    setValidationError("");
  }, [isOpen, rangeFrom, rangeTo]);

  const draftFrom = parseDateOnlyKey(draftFromKey);
  const draftTo = parseDateOnlyKey(draftToKey);
  const normalizedDraft = normalizeViewRange(draftFrom, draftTo);
  const draftDayCount = countDaysInclusive(normalizedDraft.from, normalizedDraft.to);

  const monthCells = useMemo(() => buildMonthCells(visibleMonth), [visibleMonth]);

  const isDayDisabled = (dayKey: string) => {
    if (!bounds) {
      return false;
    }
    return dayKey < bounds.minDate || dayKey > bounds.maxDate;
  };

  const isDayInRange = (dayKey: string) => {
    const fromKey = toDateOnlyKey(normalizedDraft.from);
    const toKey = toDateOnlyKey(normalizedDraft.to);
    return dayKey >= fromKey && dayKey <= toKey;
  };

  const handleDayClick = (dayKey: string) => {
    if (isDayDisabled(dayKey)) {
      return;
    }

    setValidationError("");

    if (!awaitingEnd) {
      setDraftFromKey(dayKey);
      setDraftToKey(dayKey);
      setAwaitingEnd(true);
      return;
    }

    const fromKey = draftFromKey <= dayKey ? draftFromKey : dayKey;
    const toKey = draftFromKey <= dayKey ? dayKey : draftFromKey;
    setDraftFromKey(fromKey);
    setDraftToKey(toKey);
    setAwaitingEnd(false);
  };

  const handleApply = () => {
    const from = clampDateKeyToBounds(toDateOnlyKey(normalizedDraft.from), bounds);
    const to = clampDateKeyToBounds(toDateOnlyKey(normalizedDraft.to), bounds);
    const next = normalizeViewRange(parseDateOnlyKey(from), parseDateOnlyKey(to));
    const days = countDaysInclusive(next.from, next.to);

    if (days > SCHEDULE_VIEW_RANGE_MAX_DAYS) {
      setValidationError(
        `Zakres moze obejmowac maksymalnie ${SCHEDULE_VIEW_RANGE_MAX_DAYS} dni (wybrano ${days}).`
      );
      return;
    }

    onApply(next.from, next.to);
    onClose();
  };

  const handleCurrentWeek = () => {
    if (!semester) {
      return;
    }

    const defaults = getDefaultViewRangeForSemester(semester);
    setDraftFromKey(toDateOnlyKey(defaults.from));
    setDraftToKey(toDateOnlyKey(defaults.to));
    setVisibleMonth(startOfMonth(defaults.from));
    setAwaitingEnd(false);
    setValidationError("");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Zakres dat harmonogramu">
      <div className="schedule-date-range-modal">
        {/* <p className="schedule-date-range-modal__hint">
          Kliknij dzien poczatku, potem dzien konca. Zakres wyswietli kolumny siatki od daty od do daty do.
        </p> */}

        <div className="schedule-date-range-modal__summary">
          <div className="schedule-date-range-summary-card">
            <span>Od</span>
            <strong>{formatScheduleDateLabel(normalizedDraft.from)}</strong>
          </div>
          <div className="schedule-date-range-summary-card">
            <span>Do</span>
            <strong>{formatScheduleDateLabel(normalizedDraft.to)}</strong>
          </div>
          <div className="schedule-date-range-summary-card schedule-date-range-summary-card--accent">
            <span>Dni</span>
            <strong>{draftDayCount}</strong>
          </div>
        </div>

        {bounds ? (
          <p className="schedule-date-range-modal__bounds">
            Dozwolony zakres semestru:{" "}
            <strong>
              {formatScheduleDateLabel(parseDateOnlyKey(bounds.minDate))} —{" "}
              {formatScheduleDateLabel(parseDateOnlyKey(bounds.maxDate))}
            </strong>
          </p>
        ) : null}

        <div className="schedule-date-range-calendar">
          <div className="schedule-date-range-calendar__toolbar">
            <Button
              onClick={() => setVisibleMonth((current) => addMonths(current, -1))}
              type="button"
              variant="secondary"
            >
              ‹
            </Button>
            <strong className="schedule-date-range-calendar__title">{monthTitle(visibleMonth)}</strong>
            <Button
              onClick={() => setVisibleMonth((current) => addMonths(current, 1))}
              type="button"
              variant="secondary"
            >
              ›
            </Button>
          </div>

          <div className="schedule-date-range-calendar__weekdays" aria-hidden>
            {WEEKDAY_LABELS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>

          <div className="schedule-date-range-calendar__grid" role="grid">
            {monthCells.map((cell) => {
              const disabled = isDayDisabled(cell.key);
              const inRange = isDayInRange(cell.key);
              const isStart = cell.key === toDateOnlyKey(normalizedDraft.from);
              const isEnd = cell.key === toDateOnlyKey(normalizedDraft.to);
              const isToday = cell.key === toDateOnlyKey(new Date());

              return (
                <button
                  aria-label={formatScheduleDateLabel(cell.date)}
                  aria-pressed={inRange}
                  className={[
                    "schedule-date-range-calendar__day",
                    !cell.inMonth ? "is-outside" : "",
                    disabled ? "is-disabled" : "",
                    inRange ? "is-in-range" : "",
                    isStart ? "is-range-start" : "",
                    isEnd ? "is-range-end" : "",
                    isToday ? "is-today" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  disabled={disabled}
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

        {validationError ? (
          <p className="schedule-date-range-modal__error" role="alert">
            {validationError}
          </p>
        ) : null}

        <div className="schedule-date-range-modal__footer">
          <Button onClick={handleCurrentWeek} type="button" variant="secondary">
            Biezacy tydzien
          </Button>
          <div className="schedule-date-range-modal__footer-actions">
            <Button onClick={onClose} type="button" variant="secondary">
              Anuluj
            </Button>
            <Button onClick={handleApply} type="button" variant="primary">
              Zastosuj ({formatScheduleRangeLabel(normalizedDraft.from, normalizedDraft.to)})
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
