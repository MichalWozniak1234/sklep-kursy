export interface MyEnrollmentFinalGradeListItem {
  courseId: number;
  courseTitle: string;
  courseCode: string;
  semesterName: string;
  programSemesterNumber: number | null;
  subjectEcts: number | null;
  mainLecturerFullName: string;
  finalGradeValue: number | null;
  gradeLabel: string;
  gradeDisplay: string;
  issuedAt: string | null;
  isIssued: boolean;
}

export interface MyEnrollmentFinalGradesAcademicSemesterAverage {
  semesterName: string;
  gpa: number | null;
}

export interface MyEnrollmentFinalGradesPlanSemesterGroup {
  programSemesterNumber: number;
  label: string;
  totalEcts: number;
  grades: MyEnrollmentFinalGradeListItem[];
}

export interface MyEnrollmentFinalGradesPlanSummary {
  overallGpa: number | null;
  academicSemesterAverages: MyEnrollmentFinalGradesAcademicSemesterAverage[];
  semesters: MyEnrollmentFinalGradesPlanSemesterGroup[];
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

export function formatGpaValue(value: number | null | undefined): string {
  if (value == null) {
    return "—";
  }

  return new Intl.NumberFormat("pl-PL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
