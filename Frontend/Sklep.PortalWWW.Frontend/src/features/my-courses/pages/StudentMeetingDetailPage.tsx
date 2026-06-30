import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { MEETING_STATUS_LABELS } from "@/features/lecturer-courses/types/lecturerMeeting";
import { studentMeetingsApi } from "@/features/my-courses/api/studentMeetingsApi";
import type { StudentCourseMeetingDetail } from "@/features/my-courses/types/studentMeeting";
import {
  getStudentAttendanceBadgeClass,
  getStudentAttendanceStatusLabel,
} from "@/features/my-courses/types/studentMeeting";

interface StudentMeetingDetailPageProps {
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

export default function StudentMeetingDetailPage({
  courseId,
  meetingId,
  onBackToMeetings,
}: StudentMeetingDetailPageProps) {
  const [meeting, setMeeting] = useState<StudentCourseMeetingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMeeting() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await studentMeetingsApi.getMeetingDetail(courseId, meetingId);
        if (!cancelled) {
          setMeeting(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setMeeting(null);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono spotkania lub nie masz do niego dostępu.");
          } else {
            setError("Nie udało się pobrać szczegółów spotkania.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadMeeting();

    return () => {
      cancelled = true;
    };
  }, [courseId, meetingId]);

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie szczegółów spotkania...</p>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać spotkania."}</p>
        <button className="btn btn-outline" onClick={onBackToMeetings} type="button">
          Wróć do listy spotkań
        </button>
      </div>
    );
  }

  return (
    <div className="page-layout my-courses-page student-meeting-detail-page">
      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Szczegóły spotkania</h1>
          <p className="home-section-subtitle">
            {meeting.courseCode} · {meeting.formName}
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

        <section className="student-meeting-detail-card">
          <header className="student-meeting-detail-header">
            <h2>{formatMeetingDateTime(meeting.startAt, meeting.endAt)}</h2>
            <span className="my-course-badge my-course-badge-dark">
              {MEETING_STATUS_LABELS[meeting.meetingStatus] ?? "Nieznany"}
            </span>
          </header>

          <dl className="student-meeting-detail-list">
            <div>
              <dt>Forma</dt>
              <dd>{meeting.formName}</dd>
            </div>
            <div>
              <dt>Sala</dt>
              <dd>{meeting.roomName || "Brak sali"}</dd>
            </div>
            <div>
              <dt>Prowadzący</dt>
              <dd>{meeting.lecturerFullName || "Brak przypisanego prowadzącego"}</dd>
            </div>
            <div>
              <dt>Tryb realizacji</dt>
              <dd>{meeting.deliveryModeName || "—"}</dd>
            </div>
            <div>
              <dt>Temat</dt>
              <dd>{meeting.topic || "—"}</dd>
            </div>
            {meeting.notes ? (
              <div>
                <dt>Notatki</dt>
                <dd>{meeting.notes}</dd>
              </div>
            ) : null}
          </dl>

          <section className="student-meeting-attendance-panel">
            <h3>Moja obecność</h3>
            <p>
              <span className={getStudentAttendanceBadgeClass(meeting.myAttendanceStatus)}>
                {getStudentAttendanceStatusLabel(meeting.myAttendanceStatus)}
              </span>
            </p>
            {meeting.myAttendanceNotes ? (
              <p className="student-meeting-attendance-notes">
                Uwagi: {meeting.myAttendanceNotes}
              </p>
            ) : null}
          </section>
        </section>
      </div>
    </div>
  );
}
