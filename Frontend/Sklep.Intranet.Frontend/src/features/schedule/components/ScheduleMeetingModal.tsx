import { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/common/Modal";
import type { CourseDelivery } from "@/features/courses/types/course";
import CoursePickerModal from "@/features/courses/components/CoursePickerModal";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import type { Room } from "@/features/rooms/types/room";
import type { TimeGrid } from "@/features/time-grids/types/timeGrid";
import { scheduleApi } from "@/features/schedule/api/scheduleApi";
import ScheduleLecturerPickerModal from "@/features/schedule/components/ScheduleLecturerPickerModal";
import { mapScheduleContextDeliveries } from "@/features/schedule/mappers/scheduleCourseContext";
import { formatPlanLessonHours } from "@/utils/lessonHours";
import {
  isCoursesScheduleMode,
  type ScheduleDraftRow,
  type ScheduleMode,
  type ScheduleRoomOccupancyDto,
} from "@/features/schedule/types/schedule";
import { fromDatetimeLocalValue, toDatetimeLocalValue, toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import {
  STATUS_CANCELLED,
  STATUS_COMPLETED,
  STATUS_RESCHEDULED,
  STATUS_SCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";

interface ScheduleMeetingModalProps {
  isOpen: boolean;
  mode: ScheduleMode;
  row: ScheduleDraftRow | null;
  selectedCourseId: number | null;
  semesterId: string;
  rooms: Room[];
  deliveryModes: DeliveryMode[];
  timeGrids: TimeGrid[];
  draftRows: ScheduleDraftRow[];
  onClose: () => void;
  onSave?: () => void;
  onCancel?: () => void;
  onDelete?: (key: string) => void;
  onReschedule?: (key: string) => void | Promise<void>;
  onApplyPatch: (key: string, patch: Partial<ScheduleDraftRow>) => void;
  onApplyCourse: (rowKey: string, courseId: number, courseCode: string, courseTitle: string) => void;
  onApplyDelivery: (
    rowKey: string,
    courseDeliveryId: number,
    courseDeliveryFormName: string,
    fallbackLecturerId?: number
  ) => void | Promise<void>;
}

export default function ScheduleMeetingModal({
  isOpen,
  mode,
  row,
  selectedCourseId,
  semesterId,
  rooms,
  deliveryModes,
  timeGrids,
  draftRows,
  onClose,
  onSave,
  onCancel,
  onDelete,
  onReschedule,
  onApplyPatch,
  onApplyCourse,
  onApplyDelivery,
}: ScheduleMeetingModalProps) {
  const [courseDeliveries, setCourseDeliveries] = useState<CourseDelivery[]>([]);
  const [isCoursePickerOpen, setIsCoursePickerOpen] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [isRoomPickerOpen, setIsRoomPickerOpen] = useState(false);
  const [isLecturerPickerOpen, setIsLecturerPickerOpen] = useState(false);
  const [occupancy, setOccupancy] = useState<ScheduleRoomOccupancyDto[]>([]);
  const [roomLoadError, setRoomLoadError] = useState("");
  const [loadedForKey, setLoadedForKey] = useState<string | null>(null);
  const [pendingRoomId, setPendingRoomId] = useState<number | null>(null);

  // Reset stanu kursu wykonujemy podczas renderu zamiast w `useEffect`,
  // zgodnie z zaleceniem React 19 ("adjust state during render").
  // Sledzimy aktualnie zaladowane `courseId`; gdy zmienia sie wymagane
  // `courseId`, czyscimy `courseForm` i `loadError` zanim wystartuje
  // ponowne pobranie w `useEffect` ponizej.
  const requestedCourseId = isOpen && row && row.courseId > 0 ? row.courseId : null;
  const [loadedCourseId, setLoadedCourseId] = useState<number | null>(null);
  if (loadedCourseId !== requestedCourseId) {
    setLoadedCourseId(requestedCourseId);
    setCourseDeliveries([]);
    setLoadError("");
  }

  useEffect(() => {
    if (requestedCourseId === null) {
      return;
    }

    let cancelled = false;

    void scheduleApi
      .getCourseContext(requestedCourseId)
      .then((context) => {
        if (!cancelled) {
          setCourseDeliveries(mapScheduleContextDeliveries(context));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Nie udalo sie pobrac kursu (formy realizacji).");
          setCourseDeliveries([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestedCourseId]);

  const selectedDelivery = row
    ? courseDeliveries.find((delivery) => delivery.id === row.courseDeliveryId)
    : undefined;
  const assignedLecturerIds = useMemo(
    () => new Set((selectedDelivery?.lecturers ?? []).map((lecturer) => lecturer.lecturerId)),
    [selectedDelivery?.lecturers]
  );
  const lecturerOptions = useMemo(
    () =>
      (selectedDelivery?.lecturers ?? [])
        .slice()
        .sort((left, right) => left.sortOrder - right.sortOrder)
        .map((lecturer) => ({
          id: lecturer.lecturerId,
          fullName: lecturer.lecturerFullName,
        })),
    [selectedDelivery?.lecturers]
  );

  useEffect(() => {
    if (!row || assignedLecturerIds.size === 0 || assignedLecturerIds.has(row.lecturerId)) {
      return;
    }

    const firstAssignedLecturer = selectedDelivery?.lecturers
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)[0];

    if (firstAssignedLecturer) {
      onApplyPatch(row.key, {
        lecturerId: firstAssignedLecturer.lecturerId,
        lecturerFullName: firstAssignedLecturer.lecturerFullName,
      });
    }
  }, [assignedLecturerIds, onApplyPatch, row, selectedDelivery?.lecturers]);

  // Inicjalizacja `pendingRoomId` przy otwarciu/zmianie pickera sali odbywa sie
  // podczas renderu, zeby uniknac kaskadowego renderu przez setState w useEffect.
  // Sledzimy klucz sesji (kombinacja stanu pickera i row.key).
  const pickerSessionKey =
    isRoomPickerOpen && row ? `${row.key}:${row.roomId ?? ""}` : null;
  const [trackedPickerSessionKey, setTrackedPickerSessionKey] = useState<string | null>(null);
  if (trackedPickerSessionKey !== pickerSessionKey) {
    setTrackedPickerSessionKey(pickerSessionKey);
    setPendingRoomId(isRoomPickerOpen && row ? row.roomId || null : null);
  }

  const parsedSemesterId = Number(semesterId);
  const isSemesterValid = Number.isFinite(parsedSemesterId) && parsedSemesterId > 0;

  // Klucz aktualnie wymaganego zaladowania rezerwacji sal. Jezeli picker jest
  // zamkniety albo semestr nieprawidlowy, nic nie pobieramy.
  const desiredLoadKey =
    isRoomPickerOpen && row && isSemesterValid
      ? `${row.key}:${row.startAt}:${parsedSemesterId}`
      : null;

  // Stan "trwa ladowanie" liczymy z faktu, ze wymagany klucz rozni sie
  // od ostatnio zaladowanego - zamiast trzymac dodatkowy boolean.
  const isLoadingRoomMeetings =
    desiredLoadKey !== null && desiredLoadKey !== loadedForKey;

  // "Brak semestru" jest pochodna z propsa, a nie stanem do trzymania.
  // Dzieki temu mozemy w useEffect tylko fetchowac (bez setState reset)
  // i unikamy kaskadowych renderow.
  const displayRoomLoadError = isRoomPickerOpen && !isSemesterValid
    ? "Brak wybranego semestru."
    : loadedForKey === desiredLoadKey
      ? roomLoadError
      : "";
  const effectiveOccupancy =
    isSemesterValid && loadedForKey === desiredLoadKey ? occupancy : [];

  useEffect(() => {
    if (desiredLoadKey === null || !row) {
      return;
    }

    let cancelled = false;
    const requestKey = desiredLoadKey;

    void scheduleApi
      .getRoomOccupancy({
        semesterId: parsedSemesterId,
        dateFromUtc: toLocalDateTimeString(new Date(row.startAt)),
        dateToUtc: toLocalDateTimeString(new Date(row.endAt)),
      })
      .then((data) => {
        if (!cancelled) {
          setOccupancy(data);
          setRoomLoadError("");
          setLoadedForKey(requestKey);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOccupancy([]);
          setRoomLoadError("Nie udalo sie pobrac rezerwacji sal dla wybranego terminu.");
          setLoadedForKey(requestKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [desiredLoadKey, parsedSemesterId, row]);

  if (!isOpen || !row) {
    return null;
  }

  const lockCourse = isCoursesScheduleMode(mode) && selectedCourseId != null;
  const selectedRoom = rooms.find((room) => room.id === row.roomId);
  const activeRoomCandidates = rooms.filter((room) => room.isActive);
  const rowStart = new Date(row.startAt);
  const rowEnd = new Date(row.endAt);
  const hasValidRoomRange =
    Number.isFinite(rowStart.getTime()) &&
    Number.isFinite(rowEnd.getTime()) &&
    rowEnd.getTime() > rowStart.getTime();
  const overlapsRow = (startAt: string, endAt: string) => {
    const start = new Date(startAt);
    const end = new Date(endAt);
    return start < rowEnd && rowStart < end;
  };
  const unavailableRoomIds = new Set<number>();

  if (hasValidRoomRange) {
    for (const meeting of effectiveOccupancy) {
      if (
        meeting.meetingId !== row.serverId &&
        meeting.status !== STATUS_CANCELLED &&
        meeting.status !== STATUS_RESCHEDULED &&
        overlapsRow(meeting.startAt, meeting.endAt)
      ) {
        unavailableRoomIds.add(meeting.roomId);
      }
    }

    for (const draft of draftRows) {
      if (
        draft.key !== row.key &&
        draft.status !== STATUS_CANCELLED &&
        draft.status !== STATUS_RESCHEDULED &&
        overlapsRow(draft.startAt, draft.endAt)
      ) {
        unavailableRoomIds.add(draft.roomId);
      }
    }
  }

  const availableRooms = hasValidRoomRange
    ? activeRoomCandidates.filter((room) => !unavailableRoomIds.has(room.id))
    : [];
  const canReschedule =
    Boolean(onReschedule) &&
    row.serverId != null &&
    row.status !== STATUS_CANCELLED &&
    row.status !== STATUS_RESCHEDULED;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Spotkanie">
      {loadError ? <p className="field-error">{loadError}</p> : null}

      <div className="details-form schedule-meeting-modal">
        {!lockCourse ? (
          <div className="field">
            <label htmlFor="scheduleModalCourse">Kurs</label>
            <button
              className="field-trigger-button"
              id="scheduleModalCourse"
              onClick={() => setIsCoursePickerOpen(true)}
              type="button"
            >
              {row.courseCode
                ? `${row.courseCode} — ${row.courseTitle}`
                : "Wybierz kurs"}
            </button>
          </div>
        ) : (
          <div className="field">
            <span>Kurs</span>
            <div>
              <strong>{row.courseCode}</strong> {row.courseTitle}
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="scheduleModalDelivery">Forma realizacji (course delivery)</label>
          <select
            id="scheduleModalDelivery"
            onChange={(e) => {
              const id = Number(e.target.value);
              const d = courseDeliveries.find((x) => x.id === id);
              if (d) {
                const firstLecturer = d.lecturers
                  .slice()
                  .sort((a, b) => a.sortOrder - b.sortOrder)[0];
                onApplyDelivery(
                  row.key,
                  d.id,
                  d.courseDeliveryFormName,
                  firstLecturer?.lecturerId
                );
              }
            }}
            value={row.courseDeliveryId || ""}
          >
            <option value="">— wybierz —</option>
            {courseDeliveries.map((d) => (
              <option key={d.id} value={d.id}>
                {d.courseDeliveryFormName} ({formatPlanLessonHours(d.durationMinutes)} godz. dyd.)
              </option>
            ))}
          </select>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="scheduleModalStart">Start</label>
            <input
              id="scheduleModalStart"
              onChange={(e) => onApplyPatch(row.key, { startAt: fromDatetimeLocalValue(e.target.value) })}
              type="datetime-local"
              value={toDatetimeLocalValue(row.startAt)}
            />
          </div>
          <div className="field">
            <label htmlFor="scheduleModalEnd">Koniec</label>
            <input
              id="scheduleModalEnd"
              onChange={(e) => onApplyPatch(row.key, { endAt: fromDatetimeLocalValue(e.target.value) })}
              type="datetime-local"
              value={toDatetimeLocalValue(row.endAt)}
            />
          </div>
        </div>

        <div className="field">
          <span>Sala</span>
          <div className="schedule-room-picker-summary">
            <div>
              <strong>{selectedRoom?.name ?? "Nie wybrano sali"}</strong>
              {selectedRoom ? (
                <span>
                  {selectedRoom.capacity} miejsc
                  {selectedRoom.isOnline ? " | online" : ""}
                  {selectedRoom.isComputerRoom ? " | komputerowa" : ""}
                </span>
              ) : null}
            </div>
            <Button
              onClick={() => setIsRoomPickerOpen(true)}
              type="button"
              variant="secondary"
            >
              Wybierz sale
            </Button>
          </div>
        </div>

        <div className="field">
          <span>Prowadzacy</span>
          {lecturerOptions.length > 0 ? (
            <select
              id="scheduleModalLecturer"
              onChange={(e) => {
                const lecturerId = Number(e.target.value);
                const lecturer = lecturerOptions.find((item) => item.id === lecturerId);
                onApplyPatch(row.key, {
                  lecturerId,
                  lecturerFullName: lecturer?.fullName ?? "",
                });
              }}
              value={row.lecturerId}
            >
              {lecturerOptions.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.fullName}
                </option>
              ))}
            </select>
          ) : (
            <div className="schedule-room-picker-summary">
              <div>
                <strong>{row.lecturerFullName || "Nie wybrano prowadzacego"}</strong>
              </div>
              <Button
                onClick={() => setIsLecturerPickerOpen(true)}
                type="button"
                variant="secondary"
              >
                Wybierz prowadzacego
              </Button>
            </div>
          )}
        </div>

        <div className="field">
          <label htmlFor="scheduleModalDm">Tryb realizacji</label>
          <select
            id="scheduleModalDm"
            onChange={(e) => onApplyPatch(row.key, { deliveryModeId: Number(e.target.value) })}
            value={row.deliveryModeId}
          >
            {deliveryModes.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="scheduleModalTimeGrid">Siatka czasowa</label>
          <select
            id="scheduleModalTimeGrid"
            onChange={(e) => {
              const timeGridId = e.target.value ? Number(e.target.value) : null;
              const timeGridName =
                timeGridId === null
                  ? ""
                  : timeGrids.find((grid) => grid.id === timeGridId)?.name ?? "";
              onApplyPatch(row.key, { timeGridId, timeGridName });
            }}
            value={row.timeGridId ?? ""}
          >
            <option value="">(brak)</option>
            {timeGrids.map((grid) => (
              <option key={grid.id} value={grid.id}>
                {grid.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="scheduleModalStatus">Status</label>
          <select
            id="scheduleModalStatus"
            onChange={(e) => onApplyPatch(row.key, { status: Number(e.target.value) })}
            value={row.status}
          >
            <option value={STATUS_SCHEDULED}>Zaplanowane</option>
            <option value={STATUS_CANCELLED}>Odwolane</option>
            <option value={STATUS_COMPLETED}>Zakonczone</option>
            <option value={STATUS_RESCHEDULED}>Przelozone</option>
          </select>
        </div>

        {row.status === STATUS_CANCELLED ? (
          <Input
            id="scheduleCancelReason"
            label="Powod odwolania"
            onValueChange={(value) => onApplyPatch(row.key, { cancellationReason: value })}
            value={row.cancellationReason}
          />
        ) : null}

        <Input
          id="scheduleChangeReason"
          label="Powod przelozenia (gdy zmieniasz czas, sale, prowadzacego lub forme)"
          onValueChange={(value) => onApplyPatch(row.key, { changeReason: value })}
          value={row.changeReason}
        />

        <div className="editor-footer-actions">
          {canReschedule ? (
            <Button
              onClick={() => {
                void onReschedule?.(row.key);
              }}
              type="button"
              variant="secondary"
            >
              Przeloz
            </Button>
          ) : null}
          <Button onClick={onSave ?? onClose} type="button" variant="primary">
            Zapisz
          </Button>
          <Button onClick={onCancel ?? onClose} type="button" variant="secondary">
            Anuluj
          </Button>
          {onDelete ? (
            <Button
              className="schedule-meeting-modal-delete"
              onClick={() => onDelete(row.key)}
              type="button"
              variant="danger"
            >
              Usun
            </Button>
          ) : null}
        </div>
      </div>

      <Modal
        isOpen={isRoomPickerOpen}
        nested
        onClose={() => setIsRoomPickerOpen(false)}
        title="Rezerwacja sali"
      >
        <div className="schedule-room-picker">
          <div className="schedule-room-picker-range">
            <span>Termin</span>
            <strong>
              {toDatetimeLocalValue(row.startAt).replace("T", " ")} -{" "}
              {toDatetimeLocalValue(row.endAt).split("T")[1]}
            </strong>
          </div>

          {!hasValidRoomRange ? (
            <div className="empty-box">Ustaw poprawny czas rozpoczecia i zakonczenia.</div>
          ) : null}
          {displayRoomLoadError ? <p className="field-error">{displayRoomLoadError}</p> : null}
          {isLoadingRoomMeetings ? <div className="empty-box">Sprawdzanie dostepnosci sal...</div> : null}

          {hasValidRoomRange && !isLoadingRoomMeetings ? (
            availableRooms.length > 0 ? (
              <div className="schedule-room-picker-grid">
                {availableRooms.map((room) => (
                  <button
                    className={`schedule-room-option${pendingRoomId === room.id ? " is-selected" : ""}`}
                    key={room.id}
                    onClick={() => setPendingRoomId(room.id)}
                    type="button"
                  >
                    <span className="schedule-room-option-name">{room.name}</span>
                    <span className="schedule-room-option-meta">
                      {room.capacity} miejsc
                      {room.isOnline ? " | online" : ""}
                      {room.isComputerRoom ? " | komputerowa" : ""}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-box">Brak wolnych sal w wybranym terminie.</div>
            )
          ) : null}
          <div className="schedule-room-picker-actions">
            <Button
              className="schedule-room-picker-save"
              disabled={!pendingRoomId}
              onClick={() => {
                if (!pendingRoomId) {
                  return;
                }
                onApplyPatch(row.key, { roomId: pendingRoomId });
                setIsRoomPickerOpen(false);
              }}
              type="button"
              variant="primary"
            >
              Zapisz
            </Button>
            <Button
              onClick={() => setIsRoomPickerOpen(false)}
              type="button"
              variant="secondary"
              className="schedule-room-picker-save"
            >
              Anuluj
            </Button>
          </div>
        </div>
      </Modal>

      <CoursePickerModal
        isOpen={isCoursePickerOpen}
        onClose={() => setIsCoursePickerOpen(false)}
        onSelectCourse={(course) => {
          if (course) {
            onApplyCourse(row.key, course.id, course.code, course.subjectTitle);
          }
        }}
        selectedCourseId={row.courseId > 0 ? String(row.courseId) : ""}
        semesterId={parsedSemesterId}
      />
      <ScheduleLecturerPickerModal
        isOpen={isLecturerPickerOpen}
        onClose={() => setIsLecturerPickerOpen(false)}
        onSelect={(lecturer) => {
          onApplyPatch(row.key, {
            lecturerId: lecturer.id,
            lecturerFullName: lecturer.fullName,
          });
        }}
        selectedLecturerId={row.lecturerId > 0 ? row.lecturerId : null}
      />
    </Modal>
  );
}
