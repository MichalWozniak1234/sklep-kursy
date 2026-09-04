import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import type { Room } from "@/features/rooms/types/room";
import ScheduleWizardPlannedEntriesList from "@/features/schedule/components/ScheduleWizardPlannedEntriesList";
import ScheduleWizardTimeBlockButton from "@/features/schedule/components/ScheduleWizardTimeBlockButton";
import type { ScheduleDraftRow } from "@/features/schedule/types/schedule";
import {
  type ScheduleTimeBlock,
} from "@/features/schedule/utils/scheduleBlockHours";
import {
  buildWizardSlotKey,
  getDayBlockAvailability,
  resolveBlockLockState,
} from "@/features/schedule/utils/scheduleWizardBlockAvailability";
import type { PlannedMeetingEntry } from "@/features/schedule/utils/scheduleTimeGridWizardPlan";
import { findStandardBlockIndexForEntry } from "@/features/schedule/utils/scheduleTimeGridWizardPlan";

interface ScheduleDaySlotPanelProps {
  availabilityByKey: Map<string, import("@/features/schedule/types/schedule").WizardBlockAvailabilityState>;
  blocks: ScheduleTimeBlock[];
  standardBlocks: ScheduleTimeBlock[];
  bulkLecturerId: number;
  dateKey: string;
  dateLabel: string;
  defaultDurationMinutes: number;
  defaultRoomName?: string;
  draftRows: ScheduleDraftRow[];
  entries: PlannedMeetingEntry[];
  isLoadingAvailability: boolean;
  lecturers: LecturerPickerItem[];
  onAddBlock: (block: ScheduleTimeBlock) => void;
  onAddEmpty: () => void;
  onRemoveEntry: (entryId: string) => void;
  onToggleBlockUnlock: (slotKey: string) => void;
  onUpdateEntry: (entryId: string, patch: Partial<PlannedMeetingEntry>) => void;
  overlapDraftRows?: ScheduleDraftRow[];
  readOnly?: boolean;
  rooms: Room[];
  semesterId: number;
  unlockedBlockKeys: Set<string>;
}

export default function ScheduleDaySlotPanel({
  availabilityByKey,
  blocks,
  standardBlocks,
  bulkLecturerId,
  dateKey,
  dateLabel,
  defaultDurationMinutes,
  defaultRoomName,
  draftRows,
  entries,
  isLoadingAvailability,
  lecturers,
  onAddBlock,
  onAddEmpty,
  onRemoveEntry,
  onToggleBlockUnlock,
  onUpdateEntry,
  overlapDraftRows = [],
  readOnly = false,
  rooms,
  semesterId,
  unlockedBlockKeys,
}: ScheduleDaySlotPanelProps) {
  const hasLecturer = bulkLecturerId > 0;

  const usedBlockIndexes = new Set(
    entries
      .map((entry) => findStandardBlockIndexForEntry(entry, standardBlocks))
      .filter((index): index is number => index != null)
  );

  return (
    <div className="schedule-day-slot-panel">
      <div className="schedule-day-slot-panel__header">
        <div>
          <strong>{dateLabel}</strong>
          <p className="schedule-day-slot-panel__subtitle">
            {defaultRoomName
              ? `Sala domyslna: ${defaultRoomName}. Kliknij blok, aby dodac spotkanie. Kłódka oznacza kolizje prowadzacego — odblokuj, aby mimo to dodac termin.`
              : "Wybierz prowadzacego, potem kliknij blok i wybierz sale. Kłódka oznacza kolizje prowadzacego — odblokuj, aby mimo to wybrac sale."}
          </p>
        </div>
        <span className="schedule-day-slot-panel__count">{entries.length} spotkan</span>
      </div>

      <div className="schedule-day-slot-panel__legend">
        <span className="schedule-day-slot-panel__legend-item schedule-day-slot-panel__legend-item--free">
          Wolny blok
        </span>
        <span className="schedule-day-slot-panel__legend-item schedule-day-slot-panel__legend-item--conflict">
          <i aria-hidden="true" className="bi bi-lock-fill" /> Zablokowany
        </span>
        <span className="schedule-day-slot-panel__legend-item schedule-day-slot-panel__legend-item--picked">
          Wybrany
        </span>
      </div>

      <div className="schedule-day-slot-panel__blocks">
        {blocks.map((block) => {
          const slotKey = buildWizardSlotKey(dateKey, block.index);
          const availability = getDayBlockAvailability(availabilityByKey, dateKey, block);
          const lockState = resolveBlockLockState({
            availability,
            hasLecturer,
            isLoadingAvailability,
          });
          const isPicked = usedBlockIndexes.has(block.index);
          const displayLockState =
            defaultRoomName && !isPicked && lockState.kind === "free"
              ? {
                  ...lockState,
                  label: defaultRoomName,
                  detail: `Sala: ${defaultRoomName}`,
                }
              : lockState;

          return (
            <ScheduleWizardTimeBlockButton
              block={block}
              isPicked={isPicked}
              isUnlocked={unlockedBlockKeys.has(slotKey)}
              key={block.index}
              lockState={displayLockState}
              onAdd={() => onAddBlock(block)}
              onToggleUnlock={() => onToggleBlockUnlock(slotKey)}
              readOnly={readOnly}
            />
          );
        })}
      </div>

      <ScheduleWizardPlannedEntriesList
        addDisabled={!hasLecturer}
        availabilityByKey={availabilityByKey}
        dateKey={dateKey}
        defaultDurationMinutes={defaultDurationMinutes}
        draftRows={draftRows}
        emptyMessage="Brak spotkan — wybierz blok godzinowy powyzej."
        entries={entries}
        lecturers={lecturers}
        onAddEmpty={onAddEmpty}
        onRemoveEntry={onRemoveEntry}
        onUpdateEntry={onUpdateEntry}
        overlapDraftRows={overlapDraftRows}
        readOnly={readOnly}
        rooms={rooms}
        semesterId={semesterId}
      />
    </div>
  );
}
