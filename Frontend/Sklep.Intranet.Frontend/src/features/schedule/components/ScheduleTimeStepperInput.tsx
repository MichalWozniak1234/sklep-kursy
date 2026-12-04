import {
  adjustTimeInputMinutes,
  clampTimeInputMinutes,
  minutesToTimeInputValue,
  timeInputValueToMinutes,
  TIME_INPUT_STEP_MINUTES,
} from "@/features/schedule/utils/scheduleBlockHours";

interface ScheduleTimeStepperInputProps {
  disabled?: boolean;
  label: string;
  maxMinutes?: number;
  minMinutes?: number;
  onChangeMinutes: (minutes: number) => void;
  valueMinutes: number;
}

function resolveNextMinutes(
  valueMinutes: number,
  deltaSteps: number,
  minMinutes?: number,
  maxMinutes?: number
): number {
  return clampTimeInputMinutes(
    adjustTimeInputMinutes(valueMinutes, deltaSteps),
    minMinutes,
    maxMinutes
  );
}

export default function ScheduleTimeStepperInput({
  disabled = false,
  label,
  maxMinutes,
  minMinutes,
  onChangeMinutes,
  valueMinutes,
}: ScheduleTimeStepperInputProps) {
  const canIncrease =
    !disabled &&
    resolveNextMinutes(valueMinutes, 1, minMinutes, maxMinutes) > valueMinutes;
  const canDecrease =
    !disabled &&
    resolveNextMinutes(valueMinutes, -1, minMinutes, maxMinutes) < valueMinutes;

  const handleStep = (deltaSteps: number) => {
    const nextMinutes = resolveNextMinutes(valueMinutes, deltaSteps, minMinutes, maxMinutes);
    if (nextMinutes !== valueMinutes) {
      onChangeMinutes(nextMinutes);
    }
  };

  return (
    <div className="schedule-time-stepper">
      <span className="schedule-time-stepper__label">{label}</span>
      <div className="schedule-time-stepper__field">
        <input
          className="schedule-time-stepper__input"
          disabled={disabled}
          onChange={(event) => {
            const minutes = timeInputValueToMinutes(event.target.value);
            if (minutes === null) {
              return;
            }
            onChangeMinutes(clampTimeInputMinutes(minutes, minMinutes, maxMinutes));
          }}
          type="time"
          value={minutesToTimeInputValue(valueMinutes)}
        />
        {!disabled ? (
          <div className="schedule-time-stepper__stepper" role="group" aria-label={`${label} ±15 min`}>
            <button
              aria-label={`Dodaj ${TIME_INPUT_STEP_MINUTES} minut`}
              className="schedule-time-stepper__step-btn"
              disabled={!canIncrease}
              onClick={() => handleStep(1)}
              title={`+${TIME_INPUT_STEP_MINUTES} min`}
              type="button"
            >
              <i aria-hidden="true" className="bi bi-chevron-up" />
            </button>
            <button
              aria-label={`Odejmij ${TIME_INPUT_STEP_MINUTES} minut`}
              className="schedule-time-stepper__step-btn"
              disabled={!canDecrease}
              onClick={() => handleStep(-1)}
              title={`-${TIME_INPUT_STEP_MINUTES} min`}
              type="button"
            >
              <i aria-hidden="true" className="bi bi-chevron-down" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
