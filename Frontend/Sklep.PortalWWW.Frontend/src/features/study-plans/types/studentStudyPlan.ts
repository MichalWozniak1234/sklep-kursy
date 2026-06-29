export interface MyStudyPlanListItem {
  id: number;
  type: number;
  name: string;
  code: string;
  badgeLabel: string;
  isPrimary: boolean;
  source: number;
  displayLabel: string;
}

export interface MyStudyPlanSemesterSummary {
  semesterNumber: number;
  label: string;
  itemsCount: number;
}

export interface MyStudyPlanItemHour {
  formName: string;
  hours: number;
}

export interface MyStudyPlanItem {
  id: number;
  subjectId: number;
  title: string;
  code: string;
  ects: number | null;
  assessmentType: string;
  language: string;
  courseId: number | null;
  enrollmentStatus: string;
  hoursBreakdown: MyStudyPlanItemHour[];
}

export interface MyStudyPlanDetail {
  id: number;
  type: number;
  name: string;
  code: string;
  badgeLabel: string;
  universityName: string;
  semesterCount: number;
  fieldOfStudy: string;
  studyForm: string;
  studyType: string;
  language: string;
  studyYearsStart: number | null;
  studyYearsEnd: number | null;
  facultyName: string;
  specializations: string;
  advisorFullName: string;
  currentStudentYear: number | null;
  semesters: MyStudyPlanSemesterSummary[];
}

export interface MyStudyPlanSemesterDetail {
  planId: number;
  semesterNumber: number;
  label: string;
  items: MyStudyPlanItem[];
}

export function formatHoursBreakdown(hours: MyStudyPlanItemHour[]): string {
  if (hours.length === 0) {
    return "—";
  }

  return hours.map((hour) => `${hour.formName.toLowerCase()}: ${hour.hours}`).join("; ");
}

export function getEnrollmentStatusLabel(status: string): string {
  switch (status) {
    case "Active":
      return "Zapisany";
    case "Completed":
      return "Ukończony";
    case "NotEnrolled":
      return "Brak zapisu";
    default:
      return "Niedostępny";
  }
}
