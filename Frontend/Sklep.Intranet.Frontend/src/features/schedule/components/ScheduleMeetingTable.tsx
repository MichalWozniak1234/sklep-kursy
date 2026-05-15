import Button from "@/components/ui/Button";
import type { ScheduleDraftRow } from "@/features/schedule/types/schedule";
import {
  STATUS_CANCELLED,
  STATUS_COMPLETED,
  STATUS_RESCHEDULED,
  STATUS_SCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";

interface ScheduleMeetingTableProps {
  rows: ScheduleDraftRow[];
  editMode: boolean;
  isLoading: boolean;
  onEditRow: (key: string) => void;
  onDeleteRow: (key: string) => void;
  onCancelRow?: (key: string) => void;
  onRescheduleRow?: (key: string) => void;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDate(startIso: string): string {
  const d = new Date(startIso);
  return `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()}`;
}

function formatTimeRange(startIso: string, endIso: string): string {
  const s = new Date(startIso);
  const e = new Date(endIso);
  return `${pad2(s.getHours())}:${pad2(s.getMinutes())} - ${pad2(e.getHours())}:${pad2(e.getMinutes())}`;
}

function courseMeetingRowClass(row: ScheduleDraftRow): string {
  if (row.status === STATUS_CANCELLED) {
    return "schedule-row-muted";
  }

  if (row.status === STATUS_RESCHEDULED) {
    return "schedule-row-rescheduled";
  }

  if (row.status === STATUS_COMPLETED) {
    return "schedule-row-completed";
  }

  return "schedule-row-pending";
}

function statusLabel(status: number): string {
  switch (status) {
    case STATUS_SCHEDULED:
      return "Zaplanowane";
    case STATUS_CANCELLED:
      return "Odwolane";
    case STATUS_COMPLETED:
      return "Zakonczone";
    case STATUS_RESCHEDULED:
      return "Przelozone";
    default:
      return String(status);
  }
}

function getDateSortValue(value: string): number {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : Number.MAX_SAFE_INTEGER;
}

function compareCourseMeetingRows(left: ScheduleDraftRow, right: ScheduleDraftRow): number {
  const byStart = getDateSortValue(left.startAt) - getDateSortValue(right.startAt);
  if (byStart !== 0) {
    return byStart;
  }

  const byEnd = getDateSortValue(left.endAt) - getDateSortValue(right.endAt);
  if (byEnd !== 0) {
    return byEnd;
  }

  return left.key.localeCompare(right.key);
}

export default function ScheduleMeetingTable({
  rows,
  editMode,
  isLoading,
  onEditRow,
  onDeleteRow,
  onCancelRow,
  onRescheduleRow,
}: ScheduleMeetingTableProps) {
  if (isLoading && rows.length === 0) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  if (rows.length === 0) {
    return <div className="empty-box">Brak spotkan w wybranym zakresie.</div>;
  }

  const sortedCourseRows = rows.slice().sort(compareCourseMeetingRows);

  return (
    <div className="table-scroll">
      <table className="schedule-course-meeting-table">
        <thead>
          <tr>
            <th>Nr</th>
            <th>Data</th>
            <th>Godziny</th>
            <th>Forma</th>
            <th>Sala</th>
            <th>Prowadzacy</th>
            <th>Tematyka</th>
            <th>Uwagi</th>
            <th>Status</th>
            {editMode ? <th className="schedule-col-actions">Akcje</th> : null}
          </tr>
        </thead>
        <tbody>
          {sortedCourseRows.map((r, index) => {
            const locked = r.status === STATUS_COMPLETED || r.status === STATUS_RESCHEDULED;
            const canCloseAfterTerm = r.status === STATUS_SCHEDULED || r.status === STATUS_COMPLETED;
            return (
              <tr className={courseMeetingRowClass(r)} key={r.key}>
                <td className="schedule-course-meeting-index">{index + 1}</td>
                <td>{formatDate(r.startAt)}</td>
                <td className="schedule-course-meeting-time">{formatTimeRange(r.startAt, r.endAt)}</td>
                <td>{r.courseDeliveryFormName || "-"}</td>
                <td>{r.roomName || "-"}</td>
                <td>{r.lecturerFullName || "-"}</td>
                <td>{r.topic || "-"}</td>
                <td>{r.notes || "-"}</td>
                <td>{statusLabel(r.status)}</td>
                {editMode ? (
                  <td className="schedule-col-actions">
                    <Button onClick={() => onEditRow(r.key)} type="button" variant="secondary">
                      Edytuj
                    </Button>
                    {onCancelRow ? (
                      <>
                        {" "}
                        <Button
                          disabled={!canCloseAfterTerm}
                          onClick={() => onCancelRow(r.key)}
                          type="button"
                          variant="danger"
                        >
                          Odwolaj
                        </Button>
                      </>
                    ) : null}{" "}
                    {onRescheduleRow ? (
                      <>
                        <Button
                          disabled={!canCloseAfterTerm}
                          onClick={() => onRescheduleRow(r.key)}
                          type="button"
                          variant="secondary"
                        >
                          Przeloz
                        </Button>{" "}
                      </>
                    ) : null}
                    <Button
                      disabled={locked}
                      onClick={() => onDeleteRow(r.key)}
                      type="button"
                      variant="danger"
                    >
                      Usun
                    </Button>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
