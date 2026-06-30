import {
  formatFinalGradeDate,
  type MyEnrollmentFinalGradeListItem,
} from "../types/studentFinalGrade";

interface StudentFinalGradeRowProps {
  grade: MyEnrollmentFinalGradeListItem;
}

export default function StudentFinalGradeRow({ grade }: StudentFinalGradeRowProps) {
  return (
    <article className="student-final-grade-row">
      <header className="student-final-grade-row__course-header">
        <strong>{grade.courseTitle}</strong>
      </header>

      <div className="student-final-grade-row__body">
        <span className="student-final-grade-row__icon" aria-hidden="true">
          <i className="bi bi-mortarboard-fill" />
        </span>

        <div className="student-final-grade-row__details">
          <p className="student-final-grade-row__meta">
            Ocena:{" "}
            <strong className="student-final-grade-row__grade-value">
              {grade.isIssued ? grade.gradeDisplay : "Nie wystawiono"}
            </strong>
          </p>
          {grade.subjectEcts != null ? (
            <p className="student-final-grade-row__meta">ECTS: {grade.subjectEcts}</p>
          ) : null}
          <p className="student-final-grade-row__meta">
            Data: {formatFinalGradeDate(grade.issuedAt)}
          </p>
        </div>

        <div className="student-final-grade-row__aside">
          <i className="bi bi-check2-all student-final-grade-row__status-icon" aria-hidden="true" />
          <span className="student-final-grade-row__code">Kod: {grade.courseCode || "—"}</span>
        </div>
      </div>
    </article>
  );
}
