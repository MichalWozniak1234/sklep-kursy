interface TaskPassStatusControlProps {
  value: boolean | null;
  disabled?: boolean;
  onChange: (isPassed: boolean) => void;
}

export default function TaskPassStatusControl({
  value,
  disabled = false,
  onChange,
}: TaskPassStatusControlProps) {
  return (
    <div className="task-pass-status-control">
      <span className="task-pass-status-label">Zaliczenie</span>
      <div className="task-pass-status-actions">
        <button
          aria-label="Oznacz jako zaliczone"
          aria-pressed={value === true}
          className={`attendance-status-quick-btn attendance-status-quick-btn-present${
            value === true ? " is-active" : ""
          }`}
          disabled={disabled}
          onClick={() => onChange(true)}
          title="Zaliczone"
          type="button"
        >
          <i className="bi bi-hand-thumbs-up-fill" aria-hidden="true" />
        </button>

        <button
          aria-label="Oznacz jako niezaliczone"
          aria-pressed={value === false}
          className={`attendance-status-quick-btn attendance-status-quick-btn-absent${
            value === false ? " is-active" : ""
          }`}
          disabled={disabled}
          onClick={() => onChange(false)}
          title="Niezaliczone"
          type="button"
        >
          <i className="bi bi-hand-thumbs-down-fill" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
