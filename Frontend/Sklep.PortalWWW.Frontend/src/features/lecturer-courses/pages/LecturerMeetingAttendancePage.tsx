import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import AttendanceStatusSelect from "@/features/lecturer-courses/components/AttendanceStatusSelect";
import { lecturerMeetingsApi } from "@/features/lecturer-courses/api/lecturerMeetingsApi";
import type {
  AttendanceStatusValue,
  LecturerCourseMeetingAttendanceRow,
  LecturerCourseMeetingAttendanceSheet,
} from "@/features/lecturer-courses/types/lecturerMeeting";
import { MEETING_STATUS_LABELS } from "@/features/lecturer-courses/types/lecturerMeeting";

interface LecturerMeetingAttendancePageProps {
  courseId: number;
  meetingId: number;
  onBackToMeetings: () => void;
}

function formatMeetingDateTime(startAt: string, endAt: string): string {
  const start = new Date(startAt);
  const end = new Date(endAt);
  const dateFormatter = new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const timeFormatter = new Intl.DateTimeFormat("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dateFormatter.format(start)} ${timeFormatter.format(start)}–${timeFormatter.format(end)}`;
}

export default function LecturerMeetingAttendancePage({
  courseId,
  meetingId,
  onBackToMeetings,
}: LecturerMeetingAttendancePageProps) {
  const [sheet, setSheet] = useState<LecturerCourseMeetingAttendanceSheet | null>(null);
  const [rows, setRows] = useState<LecturerCourseMeetingAttendanceRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSheet() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerMeetingsApi.getAttendanceSheet(courseId, meetingId);
        if (!cancelled) {
          setSheet(data);
          setRows(data.rows);
        }
      } catch (loadError) {
        if (!cancelled) {
          setSheet(null);
          setRows([]);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono spotkania lub nie masz do niego dostępu.");
          } else {
            setError("Nie udało się pobrać arkusza obecności.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadSheet();

    return () => {
      cancelled = true;
    };
  }, [courseId, meetingId]);

  useEffect(() => {
    if (!saveMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSaveMessage(null);
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [saveMessage]);

  const handleStatusChange = (memberId: number, status: AttendanceStatusValue) => {
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.courseGroupMemberId === memberId ? { ...row, status } : row,
      ),
    );
  };

  const handleNotesChange = (memberId: number, notes: string) => {
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.courseGroupMemberId === memberId ? { ...row, notes } : row,
      ),
    );
  };

  const handleSave = async () => {
    if (!sheet?.meeting.canEditAttendance) {
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const updatedSheet = await lecturerMeetingsApi.saveAttendance(courseId, meetingId, {
        rows: rows.map((row) => ({
          courseGroupMemberId: row.courseGroupMemberId,
          status: row.status,
          notes: row.notes,
        })),
      });
      setSheet(updatedSheet);
      setRows(updatedSheet.rows);
      setSaveMessage("Obecności zostały zapisane.");
    } catch (saveError) {
      if (isAxiosError(saveError) && saveError.response?.status === 409) {
        setSaveMessage(
          typeof saveError.response.data === "object" &&
            saveError.response.data !== null &&
            "message" in saveError.response.data
            ? String(saveError.response.data.message)
            : "Nie można zapisać obecności dla tego spotkania.",
        );
      } else {
        setSaveMessage("Nie udało się zapisać obecności.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie arkusza obecności...</p>
      </div>
    );
  }

  if (error || !sheet) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać arkusza obecności."}</p>
        <button className="btn btn-outline" onClick={onBackToMeetings} type="button">
          Wróć do listy spotkań
        </button>
      </div>
    );
  }

  const { meeting, summary } = sheet;
  const isReadOnly = !meeting.canEditAttendance;

  return (
    <div className="page-layout my-courses-page lecturer-attendance-page">
      {saveMessage ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {saveMessage}
        </div>
      ) : null}

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Obecności</h1>
          <p className="home-section-subtitle">
            {meeting.courseTitle} · {formatMeetingDateTime(meeting.startAt, meeting.endAt)}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToMeetings} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót do spotkań
          </button>
        </div>

        <section className="lecturer-attendance-summary">
          <span className="my-course-badge my-course-badge-cyan">
            {meeting.formName} · {meeting.roomName}
          </span>
          <span className="my-course-badge my-course-badge-dark">
            {MEETING_STATUS_LABELS[meeting.status] ?? "Nieznany"}
          </span>
          <span className="my-course-badge my-course-badge-pink">
            {summary.presentCount} obecnych / {summary.absentCount} nieobecnych /{" "}
            {summary.excusedCount} usprawiedliwionych / {summary.unmarkedCount} nieoznaczonych
          </span>
        </section>

        {isReadOnly ? (
          <div className="empty-state">
            <p className="home-section-subtitle">
              To spotkanie jest tylko do odczytu ({MEETING_STATUS_LABELS[meeting.status]}).
            </p>
          </div>
        ) : null}

        {rows.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak aktywnych studentów w grupach kursu</p>
          </div>
        ) : (
          <div className="lecturer-attendance-table-wrap">
            <table className="lecturer-attendance-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Grupa</th>
                  <th>Status</th>
                  <th>Notatka</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.courseGroupMemberId}>
                    <td>
                      <strong>{row.studentFullName || "—"}</strong>
                      {row.institutionalEmail ? (
                        <span className="lecturer-attendance-email">{row.institutionalEmail}</span>
                      ) : null}
                    </td>
                    <td>{row.courseGroupName || "—"}</td>
                    <td>
                      <AttendanceStatusSelect
                        disabled={isReadOnly || isSaving}
                        onChange={(status) =>
                          handleStatusChange(row.courseGroupMemberId, status)
                        }
                        value={row.status}
                      />
                    </td>
                    <td>
                      <input
                        className="attendance-notes-input attendance-field-input"
                        disabled={isReadOnly || isSaving}
                        onChange={(event) =>
                          handleNotesChange(row.courseGroupMemberId, event.target.value)
                        }
                        placeholder="Opcjonalna notatka"
                        type="text"
                        value={row.notes}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isReadOnly && rows.length > 0 ? (
          <div className="lecturer-attendance-actions">
            <button
              className="btn btn-primary"
              disabled={isSaving}
              onClick={() => void handleSave()}
              type="button"
            >
              {isSaving ? "Zapisywanie..." : "Zapisz obecności"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
