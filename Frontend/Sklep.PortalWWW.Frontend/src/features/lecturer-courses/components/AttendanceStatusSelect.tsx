import type { AttendanceStatusValue } from "../types/lecturerMeeting";

interface AttendanceStatusSelectProps {
  value: AttendanceStatusValue;
  disabled?: boolean;
  onChange: (value: AttendanceStatusValue) => void;
}

const OPTIONS: Array<{ value: AttendanceStatusValue; label: string }> = [
  { value: null, label: "—" },
  { value: 0, label: "Obecny" },
  { value: 1, label: "Nieobecny" },
  { value: 2, label: "Usprawiedliwiony" },
];

export default function AttendanceStatusSelect({
  value,
  disabled = false,
  onChange,
}: AttendanceStatusSelectProps) {
  return (
    <div className="attendance-status-control">
      <button
        aria-label="Oznacz jako obecny"
        className={`attendance-status-quick-btn attendance-status-quick-btn-present${
          value === 0 ? " is-active" : ""
        }`}
        disabled={disabled}
        onClick={() => onChange(0)}
        title="Obecny"
        type="button"
      >
        <i className="bi bi-hand-thumbs-up-fill" aria-hidden="true" />
      </button>

      <button
        aria-label="Oznacz jako nieobecny"
        className={`attendance-status-quick-btn attendance-status-quick-btn-absent${
          value === 1 ? " is-active" : ""
        }`}
        disabled={disabled}
        onClick={() => onChange(1)}
        title="Nieobecny"
        type="button"
      >
        <i className="bi bi-hand-thumbs-down-fill" aria-hidden="true" />
      </button>

      <select
        className="attendance-status-select attendance-field-input"
        disabled={disabled}
        onChange={(event) => {
          const nextValue = event.target.value;
          if (nextValue === "") {
            onChange(null);
            return;
          }

          onChange(Number(nextValue) as AttendanceStatusValue);
        }}
        value={value === null ? "" : value.toString()}
      >
        {OPTIONS.map((option) => (
          <option key={option.label} value={option.value === null ? "" : option.value.toString()}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
