const dayOptions = [
  { value: "1", short: "Pn", label: "Poniedzialek" },
  { value: "2", short: "Wt", label: "Wtorek" },
  { value: "3", short: "Sr", label: "Sroda" },
  { value: "4", short: "Cz", label: "Czwartek" },
  { value: "5", short: "Pt", label: "Piatek" },
  { value: "6", short: "So", label: "Sobota" },
  { value: "7", short: "Nd", label: "Niedziela" },
];

const allDayValues = dayOptions.map((day) => day.value);

interface TimeGridAllowedDaysPickerProps {
  allowedDays: string[];
  disabled?: boolean;
  onChange: (days: string[]) => void;
}

export default function TimeGridAllowedDaysPicker({
  allowedDays,
  disabled = false,
  onChange,
}: TimeGridAllowedDaysPickerProps) {
  const toggleDay = (value: string) => {
    if (disabled) {
      return;
    }

    onChange(
      allowedDays.includes(value)
        ? allowedDays.filter((day) => day !== value)
        : [...allowedDays, value]
    );
  };

  const selectAll = () => {
    if (disabled) {
      return;
    }
    onChange([...allDayValues]);
  };

  const clearAll = () => {
    if (disabled) {
      return;
    }
    onChange([]);
  };

  return (
    <div className="field">
      <div className="time-grid-day-picker__header">
        <span>Dozwolone dni</span>
        <div className="time-grid-day-picker__actions">
          <button disabled={disabled} onClick={selectAll} type="button">
            Zaznacz wszystkie
          </button>
          <button disabled={disabled} onClick={clearAll} type="button">
            Odznacz wszystkie
          </button>
        </div>
      </div>
      <div className="time-grid-day-picker">
        {dayOptions.map((day) => (
          <label
            className={`time-grid-day-option${allowedDays.includes(day.value) ? " is-selected" : ""}`}
            key={day.value}
          >
            <input
              checked={allowedDays.includes(day.value)}
              className="time-grid-day-native-input"
              disabled={disabled}
              onChange={() => toggleDay(day.value)}
              type="checkbox"
            />
            <span className="time-grid-day-check" aria-hidden="true" />
            <span className="time-grid-day-label">{day.short}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
