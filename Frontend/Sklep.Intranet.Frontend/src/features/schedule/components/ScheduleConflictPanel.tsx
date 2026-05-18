import type {
  ScheduleConflictItemDto,
  ScheduleDraftRow,
  ScheduleValidationResultDto,
  ScheduleWarningItemDto,
} from "@/features/schedule/types/schedule";

interface ScheduleConflictPanelProps {
  validation: ScheduleValidationResultDto | null;
  rows?: ScheduleDraftRow[];
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDateTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) {
    return "termin nieprawidlowy";
  }

  const date = `${pad2(start.getDate())}.${pad2(start.getMonth() + 1)}.${start.getFullYear()}`;
  const startTime = `${pad2(start.getHours())}:${pad2(start.getMinutes())}`;
  const endTime = `${pad2(end.getHours())}:${pad2(end.getMinutes())}`;
  return `${date}, ${startTime}-${endTime}`;
}

function formatMeetingRef(row: ScheduleDraftRow, index: number): string {
  const course = [row.courseCode, row.courseTitle].filter(Boolean).join(" - ") || "Kurs bez nazwy";
  const details = [
    row.courseDeliveryFormName || "forma nieuzupelniona",
    formatDateTimeRange(row.startAt, row.endAt),
    row.roomName ? `sala ${row.roomName}` : "sala nieuzupelniona",
    row.lecturerFullName ? `prowadzacy ${row.lecturerFullName}` : "prowadzacy nieuzupelniony",
  ];

  return `spotkanie ${index + 1}: ${course} (${details.join(", ")})`;
}

function findRowByMeetingId(rows: ScheduleDraftRow[], id: number): { row: ScheduleDraftRow; index: number } | null {
  const index = rows.findIndex((row) => row.serverId === id);
  return index >= 0 ? { row: rows[index], index } : null;
}

function replaceTechnicalMeetingRefs(message: string, rows: ScheduleDraftRow[]): string {
  let next = message;
  rows.forEach((row, index) => {
    if (row.serverId == null) {
      return;
    }

    const ref = formatMeetingRef(row, index);
    next = next.replace(new RegExp(`spotkania ${row.serverId}\\b`, "gi"), ref);
    next = next.replace(new RegExp(`spotkanie ${row.serverId}\\b`, "gi"), ref);
    next = next.replace(new RegExp(`spotkan ${row.serverId}\\b`, "gi"), ref);
    next = next.replace(new RegExp(`\\b${row.serverId}\\b`, "g"), ref);
  });
  return next;
}

function isWarningItem(
  item: ScheduleConflictItemDto | ScheduleWarningItemDto
): item is ScheduleWarningItemDto {
  return "meetingId" in item;
}

function kindLabel(kind: string): string {
  const labels: Record<string, string> = {
    Course: "Kolizja kursu",
    CourseDelivery: "Nieprawidlowa forma",
    CourseDeliveryLecturer: "Nieprawidlowy prowadzacy",
    CourseSemester: "Kurs poza semestrem",
    DeleteAndUpdateConflict: "Usuwanie i edycja jednoczesnie",
    DeleteSemesterMismatch: "Spotkanie poza semestrem",
    DeliveryMode: "Nieprawidlowy tryb",
    DuplicateMeetingInRequest: "Powtorzone spotkanie",
    GeneratorDeliveryMode: "Generator: brak trybu",
    GeneratorLecturer: "Generator: brak prowadzacego",
    GeneratorNoSlot: "Generator: brak terminu",
    GeneratorRange: "Generator: zakres dat",
    GeneratorRoom: "Generator: brak sali",
    GeneratorSequence: "Generator: kolejnosc form",
    Holiday: "Dzien wolny",
    InvalidMeetingState: "Niedozwolony status spotkania",
    InvalidRequestedStatus: "Niedozwolony nowy status",
    InvalidTimeRange: "Nieprawidlowy czas",
    Lecturer: "Kolizja prowadzacego",
    MissingRescheduleSource: "Brak zrodla przelozenia",
    PreferredBlock: "Niestandardowy blok godzin",
    ReviveCancelled: "Przywracanie odwolanych zajec",
    RemoteAllowedTime: "Niedozwolony termin zdalny",
    Room: "Kolizja sali",
    RoomCapacity: "Za mala sala",
    Semester: "Nieprawidlowy semestr",
    Student: "Kolizja studenta",
    UnknownDelete: "Nie znaleziono spotkania do usuniecia",
    UnknownMeeting: "Nie znaleziono spotkania",
    FridayOnline: "Zajecia zdalne w piatek",
    WeekdayOnline: "Zajecia zdalne w dzien roboczy",
    WeekendStationary: "Zajecia stacjonarne w weekend",
  };

  return labels[kind] ?? kind;
}

function formatRefs(
  item: ScheduleConflictItemDto | ScheduleWarningItemDto,
  rows: ScheduleDraftRow[]
): string {
  const ids = isWarningItem(item) ? [item.meetingId] : [item.meetingIdA, item.meetingIdB];
  const refs = ids
    .filter((id): id is number => id != null)
    .map((id) => {
      const match = findRowByMeetingId(rows, id);
      return match ? formatMeetingRef(match.row, match.index) : null;
    })
    .filter((ref): ref is string => ref != null);

  return refs.length > 0 ? ` (${refs.join(" | ")})` : "";
}

export default function ScheduleConflictPanel({ validation, rows = [] }: ScheduleConflictPanelProps) {
  if (!validation) {
    return null;
  }

  const hasBlocking = validation.blockingConflicts.length > 0;
  const hasWarnings = validation.warnings.length > 0;

  if (!hasBlocking && !hasWarnings) {
    return null;
  }

  return (
    <div className="schedule-conflict-panel">
      {hasBlocking ? (
        <div className="schedule-conflict-block">
          <h3 className="schedule-conflict-title">Konflikty blokujace</h3>
          <ul className="schedule-conflict-list">
            {validation.blockingConflicts.map((c, i) => (
              <li key={`b-${i}-${c.kind}`}>
                <strong>{kindLabel(c.kind)}</strong>{formatRefs(c, rows)}:{" "}
                {replaceTechnicalMeetingRefs(c.message, rows)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {hasWarnings ? (
        <div className="schedule-warning-block">
          <h3 className="schedule-conflict-title">Ostrzezenia</h3>
          <ul className="schedule-conflict-list">
            {validation.warnings.map((w, i) => (
              <li key={`w-${i}-${w.kind}`}>
                <strong>{kindLabel(w.kind)}</strong>{formatRefs(w, rows)}:{" "}
                {replaceTechnicalMeetingRefs(w.message, rows)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
