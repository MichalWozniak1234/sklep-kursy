import type { MyCourseListItem } from "../types/myCourse";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface MyCourseCardProps {
  course: MyCourseListItem;
}

function formatDuration(minutes: number): string | null {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} godz`;
  return `${h} godz ${m} min`;
}

function formatActivatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export default function MyCourseCard({ course }: MyCourseCardProps) {
  const duration = formatDuration(course.durationMinutes);
  const imageUrl = resolveMediaUrl(course.imageUrl);
  const courseHref = `#courses/${course.courseId}`;

  const navigateToCourse = () => {
    window.location.hash = courseHref;
  };

  return (
    <article
      className="course-card"
      role="link"
      tabIndex={0}
      onClick={navigateToCourse}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateToCourse();
        }
      }}
      aria-label={`Zobacz szczegóły kursu: ${course.title}`}
    >
      <div className="course-card-image-wrapper">
        {imageUrl ? (
          <img
            className="course-card-image"
            src={imageUrl}
            alt={course.title}
            loading="lazy"
          />
        ) : (
          <div
            className="course-card-image"
            style={{
              background: "var(--color-background)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <i className="bi bi-book" style={{ fontSize: 40, color: "var(--color-text-muted)" }} />
          </div>
        )}
      </div>

      <div className="course-card-body">
        <span className="course-card-category">{course.categoryName}</span>
        <h3 className="course-card-title">{course.title}</h3>
        {duration ? (
          <div className="course-card-meta">
            <i className="bi bi-clock" />
            {duration}
          </div>
        ) : null}
        <div className="course-card-meta">
          <i className="bi bi-calendar-check" />
          Aktywny od {formatActivatedAt(course.activatedAt)}
        </div>
      </div>

      <div className="course-card-footer">
        <span className="course-card-price">{course.statusLabel}</span>
        {course.progressPercentage > 0 ? (
          <span className="course-card-meta">{Math.round(course.progressPercentage)}% postępu</span>
        ) : null}
      </div>
    </article>
  );
}
