export interface MyEnrollmentFinalGradeListItem {
  courseId: number;
  courseTitle: string;
  courseCode: string;
  semesterName: string;
  subjectEcts: number | null;
  mainLecturerFullName: string;
  finalGradeValue: number | null;
  gradeLabel: string;
  gradeDisplay: string;
  issuedAt: string | null;
  isIssued: boolean;
}

export function formatFinalGradeDate(value: string | null): string {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}
