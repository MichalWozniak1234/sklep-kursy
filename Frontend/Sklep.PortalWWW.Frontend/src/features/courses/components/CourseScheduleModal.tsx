import { useEffect } from "react";
import type { PublicCourseScheduleItem } from "@/features/courses/types/course";
import { MEETING_STATUS_LABELS } from "@/features/lecturer-courses/types/lecturerMeeting";

interface CourseScheduleModalProps {
  courseTitle: string;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  meetings: PublicCourseScheduleItem[];
  onClose: () => void;
}

function formatDayLabel(value: string): string {
  const date = new Date(value);

  return new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatTimeRange(startAt: string, endAt: string): string {
  const start = new Date(startAt);
  const end = new Date(endAt);
  const timeFormatter = new Intl.DateTimeFormat("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${timeFormatter.format(start)} - ${timeFormatter.format(end)}`;
}

function getLocalDateKey(value: string): string {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getScheduleGroups(meetings: PublicCourseScheduleItem[]) {
  const groups = new Map<string, PublicCourseScheduleItem[]>();

  meetings.forEach((meeting) => {
    const key = getLocalDateKey(meeting.startAt);
    const group = groups.get(key);
    if (group) {
      group.push(meeting);
      return;
    }

    groups.set(key, [meeting]);
  });

  return Array.from(groups.entries()).map(([key, items]) => ({
    key,
    label: formatDayLabel(items[0].startAt),
    items,
  }));
}

function getStatusClass(status: number): string {
  if (status === 0) {
    return "course-schedule-status course-schedule-status--scheduled";
  }

  if (status === 1) {
    return "course-schedule-status course-schedule-status--cancelled";
  }

  if (status === 2) {
    return "course-schedule-status course-schedule-status--completed";
  }

  return "course-schedule-status course-schedule-status--rescheduled";
}

export default function CourseScheduleModal({
  courseTitle,
  isOpen,
  isLoading,
  error,
  meetings,
  onClose,
}: CourseScheduleModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const groups = getScheduleGroups(meetings);
  const meetingCountLabel = meetings.length === 1 ? "1 spotkanie" : `${meetings.length} spotkań`;

  return (
    <div
      className="course-schedule-modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        aria-modal="true"
        aria-labelledby="course-schedule-title"
        className="course-schedule-modal"
        role="dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="course-schedule-modal__header">
          <div className="course-schedule-modal__heading">
            <p className="course-schedule-modal__eyebrow">Harmonogram kursu</p>
            <h2 id="course-schedule-title" className="course-schedule-modal__title">
              {courseTitle}
            </h2>
            <p className="course-schedule-modal__subtitle">
              {isLoading ? "Ładowanie harmonogramu..." : meetingCountLabel}
            </p>
          </div>

          <button
            className="course-schedule-modal__close"
            onClick={onClose}
            type="button"
            aria-label="Zamknij harmonogram"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        <div className="course-schedule-modal__body">
          {error ? (
            <div className="course-schedule-state">
              <p className="course-schedule-state__title">{error}</p>
            </div>
          ) : isLoading ? (
            <div className="course-schedule-state">
              <p className="course-schedule-state__title">Ładowanie harmonogramu...</p>
            </div>
          ) : meetings.length === 0 ? (
            <div className="course-schedule-state">
              <p className="course-schedule-state__title">Brak zaplanowanych spotkań</p>
              <p className="course-schedule-state__text">
                Harmonogram pojawi się tutaj po zapisaniu i opublikowaniu spotkań kursu.
              </p>
            </div>
          ) : (
            <div className="course-schedule-list" role="list">
              {groups.map((group) => (
                <section className="course-schedule-group" key={group.key}>
                  <h3 className="course-schedule-group__title">{group.label}</h3>
                  <ul className="course-schedule-items">
                    {group.items.map((meeting) => (
                      <li className="course-schedule-item" key={meeting.id}>
                        <div className="course-schedule-item__time">
                          {formatTimeRange(meeting.startAt, meeting.endAt)}
                        </div>
                        <div className="course-schedule-item__content">
                          <div className="course-schedule-item__topline">
                            <span className="course-schedule-item__form">{meeting.formName}</span>
                            <span className={getStatusClass(meeting.status)}>
                              {meeting.statusLabel ||
                                MEETING_STATUS_LABELS[meeting.status] ||
                                "Nieznany"}
                            </span>
                          </div>
                          <div className="course-schedule-item__meta">
                            <span>{meeting.roomName || "Brak sali"}</span>
                            <span>•</span>
                            <span>{meeting.lecturerFullName || "Brak prowadzącego"}</span>
                          </div>
                          {meeting.topic ? (
                            <p className="course-schedule-item__topic">{meeting.topic}</p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
