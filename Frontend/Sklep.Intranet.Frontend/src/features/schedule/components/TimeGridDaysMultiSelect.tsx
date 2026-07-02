import { useEffect, useRef } from "react";

import Button from "@/components/ui/Button";
import { weekdayOptions } from "@/features/time-grids/constants/weekdayOptions";
import type { TimeGridCalendarColumnDto } from "@/features/time-grids/types/timeGrid";
import { columnDateKey, formatScheduleDateLabel } from "@/features/schedule/utils/scheduleDateKey";

type WeekdaySelectionState = "none" | "partial" | "all";

interface TimeGridDaysMultiSelectProps {
  columns: TimeGridCalendarColumnDto[];
  disabled?: boolean;
  selectedDates: string[];
  onChange: (dates: string[]) => void;
}

function getDatesForWeekday(columns: TimeGridCalendarColumnDto[], dayOfWeek: number): string[] {
  return columns
    .filter((column) => column.dayOfWeek === dayOfWeek)
    .map((column) => columnDateKey(column.date));
}

function getWeekdaySelectionState(
  dates: string[],
  selectedSet: Set<string>
): WeekdaySelectionState {
  if (dates.length === 0) {
    return "none";
  }

  const selectedCount = dates.filter((date) => selectedSet.has(date)).length;

  if (selectedCount === 0) {
    return "none";
  }

  if (selectedCount === dates.length) {
    return "all";
  }

  return "partial";
}

interface WeekdayCheckboxProps {
  checked: boolean;
  day: (typeof weekdayOptions)[number];
  disabled: boolean;
  indeterminate: boolean;
  onToggle: (dayOfWeek: number) => void;
}

function WeekdayCheckbox({
  checked,
  day,
  disabled,
  indeterminate,
  onToggle,
}: WeekdayCheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label
      className={[
        "time-grid-day-option",
        checked ? "is-selected" : "",
        indeterminate ? "is-indeterminate" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        ref={inputRef}
        checked={checked}
        className="time-grid-day-native-input"
        disabled={disabled}
        onChange={() => onToggle(day.dayOfWeek)}
        type="checkbox"
      />
      <span className="time-grid-day-check" aria-hidden="true" />
      <span className="time-grid-day-label">{day.short}</span>
    </label>
  );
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

  const toggleWeekday = (dayOfWeek: number) => {
    if (disabled) {
      return;
    }

    const weekdayDates = getDatesForWeekday(columns, dayOfWeek);
    if (weekdayDates.length === 0) {
      return;
    }

    const selectionState = getWeekdaySelectionState(weekdayDates, selectedSet);

    if (selectionState === "all") {
      const weekdayDateSet = new Set(weekdayDates);
      onChange(selectedDates.filter((date) => !weekdayDateSet.has(date)));
      return;
    }

    const nextSelected = new Set(selectedDates);
    weekdayDates.forEach((date) => nextSelected.add(date));
    onChange([...nextSelected].sort());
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

      <div className="schedule-wizard-days__weekdays">
        <span className="schedule-wizard-days__weekdays-label">Dni tygodnia</span>
        <div className="time-grid-day-picker">
          {weekdayOptions.map((day) => {
            const weekdayDates = getDatesForWeekday(columns, day.dayOfWeek);
            const selectionState = getWeekdaySelectionState(weekdayDates, selectedSet);
            const isWeekdayDisabled = disabled || weekdayDates.length === 0;

            return (
              <WeekdayCheckbox
                checked={selectionState === "all"}
                day={day}
                disabled={isWeekdayDisabled}
                indeterminate={selectionState === "partial"}
                key={day.value}
                onToggle={toggleWeekday}
              />
            );
          })}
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
