import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  buildRangeFromSelectedDays,
  collectValidSingleDays,
  formatDateOnlyLabel,
  formatSelectedDayChipParts,
  isDateKeyAllowedForGrid,
  parseDateOnlyKeyPublic,
  toDateOnlyKeyFromDate,
} from "@/features/time-grids/utils/timeGridRangeDates";

const WEEKDAY_LABELS = ["Pn", "Wt", "Sr", "Cz", "Pt", "So", "Nd"];

interface TimeGridSingleDaysPickerProps {
  allowedDays: string[];
  bounds?: { minDate: string; maxDate: string } | null;
  childTimeGridName?: string;
  disabled?: boolean;
  onAdd: (value: {
    startDate: string;
    endDate: string;
    includedDates: string[];
    childTimeGridName: string;
  }) => void;
  onChildTimeGridNameChange?: (value: string) => void;
  showChildNameField?: boolean;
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

export default function TimeGridSingleDaysPicker({
  allowedDays,
  bounds = null,
  childTimeGridName = "",
  disabled = false,
  onAdd,
  onChildTimeGridNameChange,
  showChildNameField = false,
}: TimeGridSingleDaysPickerProps) {
  const initialMonth = bounds?.minDate
    ? startOfMonth(parseDateOnlyKeyPublic(bounds.minDate))
    : startOfMonth(new Date());

  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [visibleMonth, setVisibleMonth] = useState(initialMonth);
  const [manualDate, setManualDate] = useState("");
  const [feedback, setFeedback] = useState("");

  const monthCells = useMemo(() => buildMonthCells(visibleMonth), [visibleMonth]);
  const selectedSet = useMemo(() => new Set(selectedDays), [selectedDays]);

  const isDayDisabled = (dayKey: string) => {
    if (!bounds) {
      return false;
    }
    return dayKey < bounds.minDate || dayKey > bounds.maxDate;
  };

  const validateDay = (dayKey: string): string | null => {
    if (!dayKey) {
      return "Podaj date.";
    }

    if (isDayDisabled(dayKey)) {
      return "Data musi miescic sie w zakresie semestru.";
    }

    if (allowedDays.length === 0) {
      return "Najpierw wybierz dozwolone dni tygodnia w sekcji powyzej.";
    }

    if (!isDateKeyAllowedForGrid(dayKey, allowedDays)) {
      return "Ten dzien tygodnia nie jest dozwolony w siatce.";
    }

    return null;
  };

  const toggleCalendarDay = (dayKey: string) => {
    if (disabled || isDayDisabled(dayKey)) {
      return;
    }

    if (selectedSet.has(dayKey)) {
      setSelectedDays((current) => current.filter((value) => value !== dayKey));
      setFeedback("");
      return;
    }

    const validationMessage = validateDay(dayKey);
    if (validationMessage) {
      setFeedback(validationMessage);
      return;
    }

    setSelectedDays((current) => [...current, dayKey].sort((left, right) => left.localeCompare(right)));
    setFeedback("");
  };

  const removeDay = (dayKey: string) => {
    setSelectedDays((current) => current.filter((value) => value !== dayKey));
    setFeedback("");
  };

  const addManualDay = () => {
    if (!manualDate) {
      setFeedback("Podaj date.");
      return;
    }

    if (selectedSet.has(manualDate)) {
      setFeedback("Ten dzien jest juz na liscie.");
      return;
    }

    const validationMessage = validateDay(manualDate);
    if (validationMessage) {
      setFeedback(validationMessage);
      return;
    }

    setSelectedDays((current) => [...current, manualDate].sort((left, right) => left.localeCompare(right)));
    setManualDate("");
    setFeedback("");
  };

  const resetSelection = () => {
    setSelectedDays([]);
    setManualDate("");
    setFeedback("");
  };

  const handleCommit = () => {
    const { validDays, error } = collectValidSingleDays(selectedDays, allowedDays, bounds);
    if (error) {
      setFeedback(error);
      return;
    }

    const builtRange = buildRangeFromSelectedDays(validDays, allowedDays);
    if (!builtRange) {
      setFeedback("Dodaj co najmniej jeden dozwolony dzien.");
      return;
    }

    onAdd({
      ...builtRange,
      childTimeGridName: childTimeGridName.trim(),
    });
    resetSelection();
  };

  return (
    <div className="time-grid-single-days-picker">
      <p className="time-grid-single-days-picker__hint">
        Kliknij dzien w kalendarzu, aby dodac go do listy. Kliknij ponownie albo uzyj minus, aby usunac.
      </p>

      {selectedDays.length > 0 ? (
        <div className="time-grid-single-days-picker__selected">
          <span>Wybrane dni ({selectedDays.length})</span>
          <div className="time-grid-single-days-picker__chips">
            {selectedDays.map((dayKey) => {
              const chipParts = formatSelectedDayChipParts(dayKey);

              return (
              <button
                className="time-grid-single-days-picker__chip"
                disabled={disabled}
                key={dayKey}
                onClick={() => removeDay(dayKey)}
                title={`Usun ${chipParts.weekday} ${chipParts.date}`}
                type="button"
              >
                <span className="time-grid-single-days-picker__chip-content">
                  <span className="time-grid-single-days-picker__chip-weekday">{chipParts.weekday}</span>
                  <span className="time-grid-single-days-picker__chip-date">{chipParts.date}</span>
                </span>
                <span aria-hidden className="time-grid-single-days-picker__chip-remove">
                  ×
                </span>
              </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="time-grid-single-days-picker__empty">Brak wybranych dni.</div>
      )}

      <div className="time-grid-single-days-picker__manual">
        <Input
          id="timeGridSingleDayManual"
          label="Dodaj date recznie"
          max={bounds?.maxDate}
          min={bounds?.minDate}
          onValueChange={setManualDate}
          type="date"
          value={manualDate}
        />
        <Button disabled={disabled || !manualDate} onClick={addManualDay} type="button" variant="secondary">
          + Dodaj dzien
        </Button>
      </div>

      <div className="time-grid-range-calendar time-grid-single-days-picker__calendar">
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
            const dayDisabled = disabled || isDayDisabled(cell.key);
            const isAllowed = isDateKeyAllowedForGrid(cell.key, allowedDays);
            const isSelected = selectedSet.has(cell.key);

            return (
              <button
                aria-label={formatDateOnlyLabel(cell.key)}
                aria-pressed={isSelected}
                className={[
                  "time-grid-range-calendar__day",
                  !cell.inMonth ? "is-outside" : "",
                  dayDisabled ? "is-disabled" : "",
                  isAllowed && !dayDisabled ? "is-candidate" : "",
                  isSelected ? "is-selected-day" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                disabled={dayDisabled}
                key={cell.key}
                onClick={() => toggleCalendarDay(cell.key)}
                type="button"
              >
                {cell.date.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      {showChildNameField && onChildTimeGridNameChange ? (
        <Input
          id="timeGridSingleDaysChildName"
          label="Nazwa opcjonalnie jesli chcesz dodac nowa siatke"
          onValueChange={onChildTimeGridNameChange}
          value={childTimeGridName}
        />
      ) : null}

      <div className="time-grid-single-days-picker__actions">
        <Button
          disabled={disabled || selectedDays.length === 0}
          onClick={handleCommit}
          type="button"
          variant="primary"
        >
          Dodaj wybrane dni
        </Button>
        {selectedDays.length > 0 ? (
          <Button disabled={disabled} onClick={resetSelection} type="button" variant="secondary">
            Wyczysc liste
          </Button>
        ) : null}
      </div>

      {feedback ? <p className="time-grid-single-days-picker__feedback">{feedback}</p> : null}
    </div>
  );
}
