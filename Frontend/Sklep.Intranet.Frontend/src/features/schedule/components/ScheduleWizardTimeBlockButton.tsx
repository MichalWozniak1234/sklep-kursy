import type { MouseEvent } from "react";
import type { WizardBlockLockState } from "@/features/schedule/types/schedule";
import type { ScheduleTimeBlock } from "@/features/schedule/utils/scheduleBlockHours";
import { formatConflictTooltip } from "@/features/schedule/utils/scheduleWizardBlockAvailability";

interface ScheduleWizardTimeBlockButtonProps {
  block: ScheduleTimeBlock;
  isPicked: boolean;
  isUnlocked: boolean;
  lockState: WizardBlockLockState;
  onAdd: () => void;
  onToggleUnlock: () => void;
  readOnly?: boolean;
}

export default function ScheduleWizardTimeBlockButton({
  block,
  isPicked,
  isUnlocked,
  lockState,
  onAdd,
  onToggleUnlock,
  readOnly = false,
}: ScheduleWizardTimeBlockButtonProps) {
  const isPrerequisiteLock = lockState.kind === "prerequisite";
  const isConflictLock = lockState.kind === "conflict" && !isUnlocked;
  const isLocked = isPrerequisiteLock || isConflictLock;
  const isFree = lockState.kind === "free" || (lockState.kind === "conflict" && isUnlocked);
  const conflictTooltip = formatConflictTooltip(lockState);
  const showConflictIndicator =
    !isPicked && lockState.kind === "conflict" && lockState.blockingReasons.length > 0;
  const showStatusOnTile =
    isPicked || lockState.kind === "free" || lockState.kind === "conflict";
  const showLock =
    isPrerequisiteLock || lockState.kind === "conflict" || lockState.kind === "loading";

  const handleLockClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (readOnly || isPicked || isPrerequisiteLock) {
      return;
    }
    onToggleUnlock();
  };

  return (
    <div
      className={[
        "schedule-day-slot-panel__block",
        isFree && !isPicked ? "schedule-day-slot-panel__block--free" : "",
        isLocked ? "schedule-day-slot-panel__block--conflict" : "",
        isPicked ? "schedule-day-slot-panel__block--picked" : "",
        isUnlocked && lockState.kind === "conflict"
          ? "schedule-day-slot-panel__block--unlocked"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {showConflictIndicator ? (
        <span className="schedule-day-slot-panel__block-conflict-indicator">
          <button
            aria-label={conflictTooltip}
            className="schedule-day-slot-panel__block-conflict-trigger"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            tabIndex={0}
            type="button"
          >
            !
          </button>
          <span className="schedule-day-slot-panel__block-conflict-tooltip" role="tooltip">
            {conflictTooltip}
          </span>
        </span>
      ) : null}

      {showLock ? (
        <button
          aria-label={
            isPrerequisiteLock
              ? conflictTooltip
              : isUnlocked
                ? "Zablokuj ponownie"
                : "Odblokuj blok mimo kolizji"
          }
          className={[
            "schedule-day-slot-panel__block-lock",
            isUnlocked ? "schedule-day-slot-panel__block-lock--open" : "",
            isPrerequisiteLock ? "schedule-day-slot-panel__block-lock--fixed" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          disabled={readOnly || isPicked || isPrerequisiteLock}
          onClick={handleLockClick}
          type="button"
        >
          <i
            aria-hidden="true"
            className={isUnlocked ? "bi bi-unlock-fill" : "bi bi-lock-fill"}
          />
        </button>
      ) : null}

      <button
        className="schedule-day-slot-panel__block-main"
        disabled={readOnly || isLocked}
        onClick={onAdd}
        type="button"
      >
        <span className="schedule-day-slot-panel__block-label">{block.label}</span>
        {showStatusOnTile ? (
          <span className="schedule-day-slot-panel__block-status">
            {isPicked ? "Wybrany" : lockState.label}
          </span>
        ) : null}
      </button>
    </div>
  );
}
