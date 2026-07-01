import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import type { LecturerListItem } from "@/features/lecturers/types/lecturer";
import type { Room } from "@/features/rooms/types/room";
import ScheduleLecturerPickerModal from "@/features/schedule/components/ScheduleLecturerPickerModal";
import ScheduleRoomPickerModal, {
  type ScheduleRoomPickerSlotRange,
} from "@/features/schedule/components/ScheduleRoomPickerModal";
import type { ScheduleDraftRow, WizardBlockAvailabilityState } from "@/features/schedule/types/schedule";
import {
  minutesToTimeInputValue,
  timeInputValueToMinutes,
} from "@/features/schedule/utils/scheduleBlockHours";
import { dateTimeFromDateKeyAndMinutes } from "@/features/schedule/utils/scheduleDaySlots";
import { toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import { getEntryAvailability } from "@/features/schedule/utils/scheduleWizardBlockAvailability";
import type { PlannedMeetingEntry } from "@/features/schedule/utils/scheduleTimeGridWizardPlan";

interface ScheduleWizardPlannedEntriesListProps {
  addDisabled?: boolean;
  availabilityByKey: Map<string, WizardBlockAvailabilityState>;
  dateKey?: string;
  dateKeys?: string[];
  defaultDurationMinutes: number;
  draftRows: ScheduleDraftRow[];
  emptyMessage: string;
  entries: PlannedMeetingEntry[];
  getEntryAvailabilityState?: (entryId: string) => WizardBlockAvailabilityState | null;
  lecturers: LecturerListItem[];
  onAddEmpty?: () => void;
  onConfirmPreview?: (entryId: string) => void;
  onRemoveEntry: (entryId: string) => void;
  onUpdateEntry: (entryId: string, patch: Partial<PlannedMeetingEntry>) => void;
  overlapDraftRows?: ScheduleDraftRow[];
  previewedEntryIds?: Set<string>;
  readOnly?: boolean;
  rooms: Room[];
  semesterId: number;
  title?: string;
}

function buildEntrySlotRanges(
  dateKeys: string[],
  entry: PlannedMeetingEntry
): ScheduleRoomPickerSlotRange[] {
  return dateKeys.map((dateKey) => ({
    startAt: toLocalDateTimeString(dateTimeFromDateKeyAndMinutes(dateKey, entry.startMinutes)),
    endAt: toLocalDateTimeString(dateTimeFromDateKeyAndMinutes(dateKey, entry.endMinutes)),
  }));
}

export default function ScheduleWizardPlannedEntriesList({
  addDisabled = false,
  availabilityByKey,
  dateKey,
  dateKeys = [],
  draftRows,
  emptyMessage,
  entries,
  getEntryAvailabilityState,
  lecturers,
  onAddEmpty,
  onConfirmPreview,
  onRemoveEntry,
  onUpdateEntry,
  overlapDraftRows = [],
  previewedEntryIds,
  readOnly = false,
  rooms,
  semesterId,
  title = "Zaplanowane spotkania",
}: ScheduleWizardPlannedEntriesListProps) {
  const [roomPickerEntryId, setRoomPickerEntryId] = useState<string | null>(null);
  const [lecturerPickerEntryId, setLecturerPickerEntryId] = useState<string | null>(null);

  const roomPickerDraftRows = useMemo(
    () => [...draftRows, ...overlapDraftRows],
    [draftRows, overlapDraftRows]
  );

  const roomPickerEntry = useMemo(
    () => entries.find((entry) => entry.id === roomPickerEntryId) ?? null,
    [entries, roomPickerEntryId]
  );
  const lecturerPickerEntry = useMemo(
    () => entries.find((entry) => entry.id === lecturerPickerEntryId) ?? null,
    [entries, lecturerPickerEntryId]
  );

  const roomPickerSlotRanges = useMemo(() => {
    if (!roomPickerEntry) {
      return null;
    }
    const keys = dateKeys.length > 0 ? dateKeys : dateKey ? [dateKey] : [];
    if (keys.length === 0) {
      return null;
    }
    return buildEntrySlotRanges(keys, roomPickerEntry);
  }, [dateKey, dateKeys, roomPickerEntry]);

  const resolveEntryAvailability = (entryId: string) =>
    getEntryAvailabilityState?.(entryId) ?? getEntryAvailability(availabilityByKey, entryId);

  return (
    <div className="schedule-day-slot-panel__entries">
      <div className="schedule-day-slot-panel__entries-header">
        <strong>{title}</strong>
        {!readOnly && onAddEmpty ? (
          <Button disabled={addDisabled} onClick={onAddEmpty} type="button" variant="secondary">
            Dodaj recznie
          </Button>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <div className="empty-box">{emptyMessage}</div>
      ) : (
        <div className="schedule-day-slot-panel__entries-list">
          {entries.map((entry) => {
            const selectedRoom = rooms.find((room) => room.id === entry.roomId);
            const selectedLecturer = lecturers.find((lecturer) => lecturer.id === entry.lecturerId);
            const isPreviewed = previewedEntryIds?.has(entry.id) ?? false;
            const entryAvailability = isPreviewed ? resolveEntryAvailability(entry.id) : null;
            const hasRoom = Boolean(selectedRoom);
            const hasConflict = Boolean(entryAvailability && !entryAvailability.available);
            const canConfirmPreview =
              entry.roomId > 0 && entry.endMinutes > entry.startMinutes;
            const minMeetingDuration = 15;
            const minEndMinutes = entry.startMinutes + minMeetingDuration;

            return (
              <article className="schedule-day-slot-panel__entry" key={entry.id}>
                <label className="schedule-day-slot-panel__time-inline">
                  <span>Od</span>
                  <input
                    disabled={readOnly}
                    onChange={(event) => {
                      const minutes = timeInputValueToMinutes(event.target.value);
                      if (minutes === null) {
                        return;
                      }
                      const nextEndMinutes =
                        entry.endMinutes <= minutes ? minutes + minMeetingDuration : entry.endMinutes;
                      onUpdateEntry(entry.id, {
                        startMinutes: minutes,
                        endMinutes: nextEndMinutes,
                      });
                    }}
                    type="time"
                    value={minutesToTimeInputValue(entry.startMinutes)}
                  />
                </label>

                <label className="schedule-day-slot-panel__time-inline">
                  <span>Do</span>
                  <input
                    disabled={readOnly}
                    min={minutesToTimeInputValue(minEndMinutes)}
                    onChange={(event) => {
                      const minutes = timeInputValueToMinutes(event.target.value);
                      if (minutes === null) {
                        return;
                      }
                      onUpdateEntry(entry.id, { endMinutes: minutes });
                    }}
                    type="time"
                    value={minutesToTimeInputValue(entry.endMinutes)}
                  />
                </label>

                <button
                  className={[
                    "schedule-day-slot-panel__picker-inline",
                    !hasRoom ? "schedule-day-slot-panel__picker-inline--empty" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  disabled={readOnly}
                  onClick={() => setRoomPickerEntryId(entry.id)}
                  title={selectedRoom?.name ?? "Wybierz sale"}
                  type="button"
                >
                  <span className="schedule-day-slot-panel__picker-inline-label">Sala</span>
                  <span className="schedule-day-slot-panel__picker-inline-value">
                    {selectedRoom?.name ?? "Wybierz"}
                  </span>
                  {!readOnly ? <i aria-hidden="true" className="bi bi-chevron-right" /> : null}
                </button>

                <button
                  className={[
                    "schedule-day-slot-panel__picker-inline",
                    !selectedLecturer ? "schedule-day-slot-panel__picker-inline--empty" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  disabled={readOnly}
                  onClick={() => setLecturerPickerEntryId(entry.id)}
                  title={selectedLecturer?.fullName ?? "Wybierz prowadzacego"}
                  type="button"
                >
                  <span className="schedule-day-slot-panel__picker-inline-label">Prow.</span>
                  <span className="schedule-day-slot-panel__picker-inline-value">
                    {selectedLecturer?.fullName ?? "Wybierz"}
                  </span>
                  {!readOnly ? <i aria-hidden="true" className="bi bi-chevron-right" /> : null}
                </button>

                {!readOnly ? (
                  <button
                    aria-label="Usun spotkanie"
                    className="schedule-day-slot-panel__entry-remove"
                    onClick={() => onRemoveEntry(entry.id)}
                    title="Usun spotkanie"
                    type="button"
                  >
                    <i aria-hidden="true" className="bi bi-trash" />
                  </button>
                ) : (
                  <span aria-hidden="true" className="schedule-day-slot-panel__entry-remove-spacer" />
                )}

                {hasConflict ? (
                  <p className="schedule-day-slot-panel__entry-error">
                    {entryAvailability?.blockingReasons[0]?.message ?? entryAvailability?.label}
                  </p>
                ) : null}

                {onConfirmPreview && !readOnly && !isPreviewed ? (
                  <div className="schedule-day-slot-panel__entry-preview-action">
                    <Button
                      disabled={!canConfirmPreview}
                      onClick={() => onConfirmPreview(entry.id)}
                      type="button"
                      variant="secondary"
                    >
                      Pokaz podglad
                    </Button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {roomPickerEntry && roomPickerSlotRanges ? (
        <ScheduleRoomPickerModal
          draftRows={roomPickerDraftRows}
          isOpen={roomPickerEntryId !== null}
          onClose={() => setRoomPickerEntryId(null)}
          onSelect={(roomId) => onUpdateEntry(roomPickerEntry.id, { roomId })}
          rooms={rooms}
          selectedRoomId={roomPickerEntry.roomId > 0 ? roomPickerEntry.roomId : null}
          semesterId={semesterId}
          slotRanges={roomPickerSlotRanges}
        />
      ) : null}

      {lecturerPickerEntry ? (
        <ScheduleLecturerPickerModal
          isOpen={lecturerPickerEntryId !== null}
          lecturers={lecturers}
          onClose={() => setLecturerPickerEntryId(null)}
          onSelect={(lecturerId) => onUpdateEntry(lecturerPickerEntry.id, { lecturerId })}
          selectedLecturerId={lecturerPickerEntry.lecturerId}
        />
      ) : null}
    </div>
  );
}
