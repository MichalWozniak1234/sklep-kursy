import type { LecturerCourseMeetingListItem } from "../types/lecturerMeeting";
import { MEETING_STATUS_LABELS } from "../types/lecturerMeeting";

interface MeetingListItemRowProps {
  courseId: number;
  meeting: LecturerCourseMeetingListItem;
  deliveryId?: number;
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

function getAttendanceSummary(meeting: LecturerCourseMeetingListItem): string {
  if (meeting.attendanceRecordedCount === 0) {
    return `0/${meeting.attendanceTotalCount} oznaczonych`;
  }

  return `${meeting.presentCount} obecnych / ${meeting.absentCount} nieobecnych / ${meeting.excusedCount} usprawiedliwionych`;
}

export default function MeetingListItemRow({ courseId, meeting, deliveryId }: MeetingListItemRowProps) {
  const deliveryQuery = deliveryId ? `?deliveryId=${deliveryId}` : "";
  const meetingHref = `#my-courses/${courseId}/meetings/${meeting.id}${deliveryQuery}`;

  const navigateToMeeting = () => {
    window.location.hash = meetingHref;
  };

  return (
    <article
      className="my-course-list-item"
      role="link"
      tabIndex={0}
      onClick={navigateToMeeting}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateToMeeting();
        }
      }}
      aria-label={`Wejdź do spotkania: ${meeting.formName}`}
    >
      <div className="my-course-list-item-icon" aria-hidden="true">
        <i className="bi bi-calendar-event" />
      </div>

      <div className="my-course-list-item-main">
        <strong className="my-course-list-item-title">
          {formatMeetingDateTime(meeting.startAt, meeting.endAt)}
        </strong>
        <span className="my-course-list-item-code">
          {meeting.formName} · {meeting.roomName || "Brak sali"} · {meeting.lecturerFullName}
        </span>
        <span className="my-course-list-item-code">
          {MEETING_STATUS_LABELS[meeting.status] ?? "Nieznany"} · {getAttendanceSummary(meeting)}
        </span>
      </div>

      <button
        className="my-course-list-item-action"
        onClick={(event) => {
          event.stopPropagation();
          navigateToMeeting();
        }}
        type="button"
        aria-label={`Otwórz obecności spotkania`}
      >
        <i className="bi bi-people" aria-hidden="true" />
      </button>
    </article>
  );
}
