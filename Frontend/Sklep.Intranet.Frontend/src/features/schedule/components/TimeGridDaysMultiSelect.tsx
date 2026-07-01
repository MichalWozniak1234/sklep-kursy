import Button from "@/components/ui/Button";
import type { TimeGridCalendarColumnDto } from "@/features/time-grids/types/timeGrid";
import { columnDateKey, formatScheduleDateLabel } from "@/features/schedule/utils/scheduleDateKey";

interface TimeGridDaysMultiSelectProps {
  columns: TimeGridCalendarColumnDto[];
  disabled?: boolean;
  selectedDates: string[];
  onChange: (dates: string[]) => void;
}

export default function TimeGridDaysMultiSelect({
  columns,
  disabled = false,
  selectedDates,
  onChange,
}: TimeGridDaysMultiSelectProps) {
  const selectedSet = new Set(selectedDates);
  const allDates = columns.map((column) => columnDateKey(column.date));

  const toggleDate = (dateKey: string) => {
    if (disabled) {
      return;
    }

    if (selectedSet.has(dateKey)) {
      onChange(selectedDates.filter((date) => date !== dateKey));
      return;
    }

    onChange([...selectedDates, dateKey].sort());
  };

  const selectAll = () => {
    if (disabled) {
      return;
    }
    onChange(allDates);
  };

  const clearAll = () => {
    if (disabled) {
      return;
    }
    onChange([]);
  };

  if (columns.length === 0) {
    return <div className="empty-box">Brak dni w kalendarzu wybranej siatki.</div>;
  }

  return (
    <div className="schedule-wizard-days">
      <div className="schedule-wizard-days__toolbar">
        <span className="schedule-wizard-days__summary">
          Wybrano <strong>{selectedDates.length}</strong> z <strong>{columns.length}</strong> dni
        </span>
        <div className="schedule-wizard-days__actions">
          <Button disabled={disabled} onClick={selectAll} type="button" variant="secondary">
            Zaznacz wszystkie
          </Button>
          <Button disabled={disabled} onClick={clearAll} type="button" variant="secondary">
            Wyczysc
          </Button>
        </div>
      </div>

      <div className="schedule-wizard-days__list">
        {columns.map((column) => {
          const dateKey = columnDateKey(column.date);
          const isSelected = selectedSet.has(dateKey);
          return (
            <label
              className={[
                "schedule-wizard-days__item",
                isSelected ? "schedule-wizard-days__item--selected" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              key={`${column.rangeId}-${dateKey}`}
            >
              <input
                checked={isSelected}
                disabled={disabled}
                onChange={() => toggleDate(dateKey)}
                type="checkbox"
              />
              <span className="schedule-wizard-days__item-label">
                {formatScheduleDateLabel(column.date, column.label, {
                  weekday: "short",
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </span>
              {column.rangeName ? (
                <span className="schedule-wizard-days__item-range">{column.rangeName}</span>
              ) : null}
            </label>
          );
        })}
      </div>
    </div>
  );
}
