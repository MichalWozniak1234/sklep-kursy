import { formatTaskDueDate } from "../types/studentTask";
import type { StudentCourseTestListItem } from "../types/studentTest";

interface StudentGlobalTestRowProps {
  test: StudentCourseTestListItem;
}

export default function StudentGlobalTestRow({ test }: StudentGlobalTestRowProps) {
  const deliveryQuery = test.courseDeliveryId ? `?deliveryId=${test.courseDeliveryId}` : "";
  const testHref = `#my-courses/${test.courseId}${deliveryQuery}`;

  const navigateToTest = () => {
    window.location.hash = testHref;
  };

  return (
    <article
      className="student-global-task-row"
      role="link"
      tabIndex={0}
      onClick={navigateToTest}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateToTest();
        }
      }}
      aria-label={`Otwórz kurs z testem: ${test.title}`}
    >
      <div className="student-global-task-row__icon is-pending" aria-hidden="true">
        <i className="bi bi-journal-richtext" />
      </div>

      <div className="student-global-task-row__body">
        <strong className="student-global-task-row__title">{test.title}</strong>
        {test.formName ? (
          <p className="student-global-task-row__meta">{test.formName}</p>
        ) : null}
        <div className="student-global-task-row__dates">
          {test.dueDate ? <span>Termin: {formatTaskDueDate(test.dueDate)}</span> : null}
        </div>
        <span className="student-global-task-row__course">{test.courseTitle}</span>
      </div>
    </article>
  );
}
