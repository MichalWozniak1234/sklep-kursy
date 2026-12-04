import { Fragment, useState } from "react";
import Button from "@/components/ui/Button";
import Pagination from "@/components/common/Pagination";
import type { ScheduleDraftRow } from "@/features/schedule/types/schedule";
import {
  STATUS_CANCELLED,
  STATUS_COMPLETED,
  STATUS_RESCHEDULED,
  STATUS_SCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";
import { getScheduleStatusPresentation } from "@/features/schedule/utils/scheduleStatusPresentation";
import { groupScheduleRowsByDate } from "@/features/schedule/utils/scheduleListGrouping";
import { useSortableList } from "@/hooks/useSortableList";

const PAGE_SIZE = 50;

type ScheduleListSortKey = "date" | "course" | "lecturer" | "room" | "timeGrid" | "status";

interface ScheduleListViewProps {
  rows: ScheduleDraftRow[];
  editMode: boolean;
  isLoading: boolean;
  onEditRow: (key: string) => void;
  onDeleteRow: (key: string) => void;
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

function getDateSortValue(value: string): number {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : Number.MAX_SAFE_INTEGER;
}

function listRowClass(row: ScheduleDraftRow): string {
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

const sortComparators: Record<
  ScheduleListSortKey,
  (left: ScheduleDraftRow, right: ScheduleDraftRow) => number
> = {
  date: (left, right) => {
    const byStart = getDateSortValue(left.startAt) - getDateSortValue(right.startAt);
    if (byStart !== 0) {
      return byStart;
    }
    return getDateSortValue(left.endAt) - getDateSortValue(right.endAt);
  },
  course: (left, right) => {
    const byCode = (left.courseCode ?? "").localeCompare(right.courseCode ?? "");
    if (byCode !== 0) {
      return byCode;
    }
    return (left.courseTitle ?? "").localeCompare(right.courseTitle ?? "");
  },
  lecturer: (left, right) =>
    (left.lecturerFullName ?? "").localeCompare(right.lecturerFullName ?? ""),
  room: (left, right) => (left.roomName ?? "").localeCompare(right.roomName ?? ""),
  timeGrid: (left, right) => (left.timeGridName ?? "").localeCompare(right.timeGridName ?? ""),
  status: (left, right) => left.status - right.status,
};

const columnDefs: { key: ScheduleListSortKey | null; label: string }[] = [
  { key: "date", label: "Data" },
  { key: null, label: "Godziny" },
  { key: "course", label: "Kurs" },
  { key: null, label: "Forma" },
  { key: "room", label: "Sala" },
  { key: "lecturer", label: "Prowadzacy" },
  { key: "timeGrid", label: "Siatka" },
  { key: "status", label: "Status" },
];

export default function ScheduleListView({
  rows,
  editMode,
  isLoading,
  onEditRow,
  onDeleteRow,
  onRescheduleRow,
}: ScheduleListViewProps) {
  const {
    items: sortedRows,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<ScheduleDraftRow, ScheduleListSortKey>({
    compareMap: sortComparators,
    initialSortDirection: "asc",
    initialSortKey: "date",
    items: rows,
    numericKeys: ["status"],
  });

  const [page, setPage] = useState(1);

  // Reset strony bez setState w useEffect (React 19 "adjust state during render").
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const effectivePage = Math.min(Math.max(page, 1), totalPages);
  if (effectivePage !== page) {
    setPage(effectivePage);
  }

  const startIndex = (effectivePage - 1) * PAGE_SIZE;
  const pagedRows = sortedRows.slice(startIndex, startIndex + PAGE_SIZE);
  const dayGroups = groupScheduleRowsByDate(pagedRows);
  const columnCount = columnDefs.length + (editMode ? 1 : 0);

  if (isLoading && rows.length === 0) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  if (rows.length === 0) {
    return <div className="empty-box">Brak spotkan w wybranym zakresie.</div>;
  }

  return (
    <div className="schedule-list-view">
      <div className="table-scroll">
        <table className="schedule-course-meeting-table schedule-list-table">
          <thead>
            <tr>
              {columnDefs.map((col) => (
                <th key={col.label}>
                  {col.key ? (
                    <button
                      className="sort-button"
                      onClick={() => handleSortChange(col.key!)}
                      type="button"
                    >
                      {col.label}
                      {sortKey === col.key
                        ? ` ${sortDirection === "asc" ? "^" : "v"}`
                        : ""}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
              {editMode ? <th className="schedule-col-actions">Akcje</th> : null}
            </tr>
          </thead>
          <tbody>
            {dayGroups.map((group, groupIndex) => (
              <Fragment key={group.dateKey}>
                {groupIndex > 0 ? (
                  <tr aria-hidden className="schedule-day-group-separator">
                    <td colSpan={columnCount} />
                  </tr>
                ) : null}
                {group.rows.map((r, rowIndex) => {
                  const locked = r.status === STATUS_COMPLETED || r.status === STATUS_RESCHEDULED;
                  const canCloseAfterTerm =
                    r.status === STATUS_SCHEDULED || r.status === STATUS_COMPLETED;
                  const status = getScheduleStatusPresentation(r.status);

                  return (
                    <tr className={listRowClass(r)} key={r.key}>
                      {rowIndex === 0 ? (
                        <td className="schedule-day-group-date" rowSpan={group.rows.length}>
                          <span className="schedule-day-group-date__label">{formatDate(r.startAt)}</span>
                        </td>
                      ) : null}
                      <td className="schedule-course-meeting-time">
                        {formatTimeRange(r.startAt, r.endAt)}
                      </td>
                      <td>
                        <span className="schedule-list-course">
                          <strong>{r.courseCode || "-"}</strong>
                          {r.courseTitle ? <span> {r.courseTitle}</span> : null}
                        </span>
                      </td>
                      <td>
                        <span className="schedule-delivery-badge">
                          {r.courseDeliveryFormName || "-"}
                        </span>
                      </td>
                      <td>{r.roomName || "-"}</td>
                      <td>{r.lecturerFullName || "-"}</td>
                      <td>{r.timeGridName || "-"}</td>
                      <td>
                        <span className={`schedule-status-badge ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      {editMode ? (
                        <td className="schedule-col-actions">
                          <div className="schedule-row-actions">
                            <Button onClick={() => onEditRow(r.key)} type="button" variant="secondary">
                              Edytuj
                            </Button>
                            {onRescheduleRow ? (
                              <Button
                                disabled={!canCloseAfterTerm}
                                onClick={() => onRescheduleRow(r.key)}
                                type="button"
                                variant="secondary"
                              >
                                Przeloz
                              </Button>
                            ) : null}
                            <Button
                              disabled={locked}
                              onClick={() => onDeleteRow(r.key)}
                              type="button"
                              variant="danger"
                            >
                              Usun
                            </Button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={effectivePage}
        onPageChange={setPage}
        pageSize={PAGE_SIZE}
        totalItems={sortedRows.length}
        totalPages={totalPages}
      />
    </div>
  );
}
