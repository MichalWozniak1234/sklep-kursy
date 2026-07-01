import { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { Room } from "@/features/rooms/types/room";
import { scheduleApi } from "@/features/schedule/api/scheduleApi";
import type { ScheduleDraftRow, ScheduleMeetingDto } from "@/features/schedule/types/schedule";
import { toDatetimeLocalValue } from "@/features/schedule/utils/scheduleDatetime";
import {
  STATUS_CANCELLED,
  STATUS_RESCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";
import { startOfLocalWeekMonday } from "@/features/schedule/utils/weekStart";

export interface ScheduleRoomPickerSlotRange {
  endAt: string;
  startAt: string;
}

interface ScheduleRoomPickerModalProps {
  draftRows: ScheduleDraftRow[];
  endAt?: string;
  excludeDraftKeys?: string[];
  isOpen: boolean;
  onClose: () => void;
  onSelect: (roomId: number) => void;
  rooms: Room[];
  selectedRoomId: number | null;
  semesterId: number;
  slotRanges?: ScheduleRoomPickerSlotRange[];
  startAt?: string;
}

function overlapsRange(
  rangeStart: Date,
  rangeEnd: Date,
  meetingStartAt: string,
  meetingEndAt: string
) {
  const start = new Date(meetingStartAt);
  const end = new Date(meetingEndAt);
  return start < rangeEnd && rangeStart < end;
}

function formatSlotRangeLabel(range: ScheduleRoomPickerSlotRange): string {
  const start = toDatetimeLocalValue(range.startAt).replace("T", " ");
  const endTime = toDatetimeLocalValue(range.endAt).split("T")[1] ?? "";
  return `${start} - ${endTime}`;
}

export default function ScheduleRoomPickerModal({
  draftRows,
  endAt = "",
  excludeDraftKeys = [],
  isOpen,
  onClose,
  onSelect,
  rooms,
  selectedRoomId,
  semesterId,
  slotRanges,
  startAt = "",
}: ScheduleRoomPickerModalProps) {
  const [pendingRoomId, setPendingRoomId] = useState<number | null>(selectedRoomId);
  const [searchText, setSearchText] = useState("");
  const [weekMeetingsByKey, setWeekMeetingsByKey] = useState<Record<string, ScheduleMeetingDto[]>>(
    {}
  );
  const [loadError, setLoadError] = useState("");
  const [loadedForKey, setLoadedForKey] = useState<string | null>(null);

  const effectiveRanges = useMemo(() => {
    if (slotRanges && slotRanges.length > 0) {
      return slotRanges;
    }

    const rowStart = new Date(startAt);
    const rowEnd = new Date(endAt);
    if (
      Number.isFinite(rowStart.getTime()) &&
      Number.isFinite(rowEnd.getTime()) &&
      rowEnd.getTime() > rowStart.getTime()
    ) {
      return [{ startAt, endAt }];
    }

    return [];
  }, [endAt, slotRanges, startAt]);

  const weekStarts = useMemo(() => {
    const unique = new Set<string>();
    for (const range of effectiveRanges) {
      const weekStart = startOfLocalWeekMonday(new Date(range.startAt)).toISOString();
      unique.add(weekStart);
    }
    return [...unique];
  }, [effectiveRanges]);

  const desiredLoadKey =
    isOpen && effectiveRanges.length > 0 && semesterId > 0
      ? `${semesterId}:${weekStarts.join("|")}`
      : null;
  const isLoading = desiredLoadKey !== null && desiredLoadKey !== loadedForKey;
  const excludeDraftKeySet = useMemo(() => new Set(excludeDraftKeys), [excludeDraftKeys]);

  useEffect(() => {
    if (!isOpen) {
      setPendingRoomId(selectedRoomId);
      setSearchText("");
      setLoadError("");
      return;
    }
    setPendingRoomId(selectedRoomId);
  }, [isOpen, selectedRoomId]);

  useEffect(() => {
    if (desiredLoadKey === null) {
      return;
    }

    let cancelled = false;
    const requestKey = desiredLoadKey;

    void Promise.all(
      weekStarts.map((weekStartUtc) =>
        scheduleApi.getWeekMeetings({ semesterId, weekStartUtc: new Date(weekStartUtc) })
      )
    )
      .then((responses) => {
        if (cancelled) {
          return;
        }

        const nextMeetings: Record<string, ScheduleMeetingDto[]> = {};
        weekStarts.forEach((weekStartUtc, index) => {
          nextMeetings[weekStartUtc] = responses[index]?.meetings ?? [];
        });
        setWeekMeetingsByKey(nextMeetings);
        setLoadError("");
        setLoadedForKey(requestKey);
      })
      .catch(() => {
        if (!cancelled) {
          setWeekMeetingsByKey({});
          setLoadError("Nie udalo sie pobrac rezerwacji sal dla wybranego terminu.");
          setLoadedForKey(requestKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [desiredLoadKey, semesterId, weekStarts]);

  const unavailableRoomIds = new Set<number>();
  if (effectiveRanges.length > 0 && loadedForKey === desiredLoadKey) {
    const allMeetings = Object.values(weekMeetingsByKey).flat();

    for (const range of effectiveRanges) {
      const rangeStart = new Date(range.startAt);
      const rangeEnd = new Date(range.endAt);
      if (!Number.isFinite(rangeStart.getTime()) || !Number.isFinite(rangeEnd.getTime())) {
        continue;
      }

      for (const meeting of allMeetings) {
        if (
          meeting.status !== STATUS_CANCELLED &&
          meeting.status !== STATUS_RESCHEDULED &&
          overlapsRange(rangeStart, rangeEnd, meeting.startAt, meeting.endAt)
        ) {
          unavailableRoomIds.add(meeting.roomId);
        }
      }

      for (const draft of draftRows) {
        if (
          excludeDraftKeySet.has(draft.key) ||
          draft.status === STATUS_CANCELLED ||
          draft.status === STATUS_RESCHEDULED
        ) {
          continue;
        }
        if (overlapsRange(rangeStart, rangeEnd, draft.startAt, draft.endAt)) {
          unavailableRoomIds.add(draft.roomId);
        }
      }
    }
  }

  const activeRoomCandidates = rooms.filter((room) => room.isActive);
  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredRooms = activeRoomCandidates.filter((room) =>
    room.name.toLowerCase().includes(normalizedSearch)
  );

  const rangeLabel =
    effectiveRanges.length === 1
      ? formatSlotRangeLabel(effectiveRanges[0]!)
      : effectiveRanges.length > 1
        ? `${effectiveRanges.length} terminy (${formatSlotRangeLabel(effectiveRanges[0]!)} i kolejne)`
        : "Ustaw godzine spotkania";

  if (!isOpen) {
    return null;
  }

  return (
    <Modal
      dialogClassName="modal-dialog--schedule-picker"
      isOpen={isOpen}
      nested
      onClose={onClose}
      title="Wybierz sale"
    >
      <div className="schedule-room-picker">
        <div className="schedule-room-picker-range">
          <span>Termin</span>
          <strong>{rangeLabel}</strong>
        </div>

        <Input
          id="scheduleRoomModalSearch"
          label="Szukaj sali"
          onValueChange={setSearchText}
          placeholder="Nazwa sali"
          value={searchText}
        />

        {loadError ? <p className="field-error">{loadError}</p> : null}
        {isLoading ? <div className="empty-box">Sprawdzanie dostepnosci sal...</div> : null}

        {!isLoading && filteredRooms.length > 0 ? (
          <div className="schedule-room-picker-grid">
            {filteredRooms.map((room) => {
              const isUnavailable = unavailableRoomIds.has(room.id);
              return (
                <button
                  className={[
                    "schedule-room-option",
                    pendingRoomId === room.id ? "is-selected" : "",
                    isUnavailable ? "is-unavailable" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  disabled={isUnavailable}
                  key={room.id}
                  onClick={() => setPendingRoomId(room.id)}
                  title={isUnavailable ? "Sala zajeta w wybranym terminie" : undefined}
                  type="button"
                >
                  <span className="schedule-room-option-name">{room.name}</span>
                  <span className="schedule-room-option-meta">
                    {room.capacity} miejsc
                    {room.isOnline ? " | online" : ""}
                    {room.isComputerRoom ? " | komputerowa" : ""}
                    {isUnavailable ? " | zajeta" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {!isLoading && filteredRooms.length === 0 ? (
          <div className="empty-box">Brak sal pasujacych do wyszukiwania.</div>
        ) : null}

        <div className="schedule-room-picker-actions">
          <Button
            disabled={!pendingRoomId || unavailableRoomIds.has(pendingRoomId)}
            onClick={() => {
              if (pendingRoomId && !unavailableRoomIds.has(pendingRoomId)) {
                onSelect(pendingRoomId);
                onClose();
              }
            }}
            type="button"
            variant="primary"
          >
            Wybierz
          </Button>
          <Button onClick={onClose} type="button" variant="secondary">
            Anuluj
          </Button>
        </div>
      </div>
    </Modal>
  );
}
