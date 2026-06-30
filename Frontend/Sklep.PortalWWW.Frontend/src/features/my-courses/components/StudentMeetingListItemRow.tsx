import { MEETING_STATUS_LABELS } from "@/features/lecturer-courses/types/lecturerMeeting";
import type { StudentCourseMeetingListItem } from "../types/studentMeeting";
import {
  getStudentAttendanceBadgeClass,
  getStudentAttendanceStatusLabel,
} from "../types/studentMeeting";

interface StudentMeetingListItemRowProps {
  courseId: number;
  meeting: StudentCourseMeetingListItem;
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

export default function StudentMeetingListItemRow({
  courseId,
  meeting,
  deliveryId,
}: StudentMeetingListItemRowProps) {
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
          {MEETING_STATUS_LABELS[meeting.meetingStatus] ?? "Nieznany"} · Moja obecność:{" "}
          <span className={getStudentAttendanceBadgeClass(meeting.myAttendanceStatus)}>
            {getStudentAttendanceStatusLabel(meeting.myAttendanceStatus)}
          </span>
        </span>
      </div>

      <button
        className="my-course-list-item-action"
        onClick={(event) => {
          event.stopPropagation();
          navigateToMeeting();
        }}
        type="button"
        aria-label="Otwórz szczegóły spotkania"
      >
        <i className="bi bi-chevron-right" aria-hidden="true" />
      </button>
    </article>
  );
}
