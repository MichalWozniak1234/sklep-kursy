import type { LecturerCourseListItem } from "../types/lecturerCourse";

interface LecturerCourseListItemRowProps {
  course: LecturerCourseListItem;
}

export default function LecturerCourseListItemRow({ course }: LecturerCourseListItemRowProps) {
  const courseHref = `#my-courses/${course.courseId}`;

  const navigateToCourse = () => {
    window.location.hash = courseHref;
  };

  return (
    <article
      className="my-course-list-item"
      role="link"
      tabIndex={0}
      onClick={navigateToCourse}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateToCourse();
        }
      }}
      aria-label={`Wejdź do kursu: ${course.title}`}
    >
      <div className="my-course-list-item-icon" aria-hidden="true">
        <i className="bi bi-mortarboard" />
      </div>

      <div className="my-course-list-item-main">
        <strong className="my-course-list-item-title">{course.title}</strong>
        <span className="my-course-list-item-code">
          Kod: {course.code || "—"} · {course.teachingRoleLabel}
        </span>
      </div>

      <button
        className="my-course-list-item-action"
        onClick={(event) => {
          event.stopPropagation();
          navigateToCourse();
        }}
        type="button"
        aria-label={`Otwórz kurs: ${course.title}`}
      >
        <i className="bi bi-journal-bookmark" aria-hidden="true" />
      </button>
    </article>
  );
}
