export type GradeComponentTypeValue = 0 | 1 | 2;

export const GRADE_COMPONENT_TYPE_LABELS: Record<GradeComponentTypeValue, string> = {
  0: "Zadanie",
  1: "Kolokwium",
  2: "Egzamin",
};

export interface LecturerCourseGradeComponent {
  id: number;
  courseDeliveryId: number;
  title: string;
  maxPoints: number;
  sortOrder: number;
  componentType: GradeComponentTypeValue;
  isFromTask: boolean;
}

export interface LecturerCourseGradeEntryCell {
  courseGradeComponentId: number;
  earnedPoints: number | null;
  maxPoints: number;
}

export interface LecturerCourseGradeRowSummary {
  totalEarned: number;
  totalMax: number;
  percentage: number;
  finalGrade: number;
}

export interface LecturerCourseGradeSheetRow {
  courseGroupMemberId: number;
  studentFullName: string;
  institutionalEmail: string;
  courseGroupName: string;
  entries: LecturerCourseGradeEntryCell[];
  summary: LecturerCourseGradeRowSummary;
}

export interface LecturerCourseGradeSheet {
  courseId: number;
  courseDeliveryId: number;
  formName: string;
  subjectEcts: number | null;
  components: LecturerCourseGradeComponent[];
  rows: LecturerCourseGradeSheetRow[];
}

export interface LecturerCourseGradeStats {
  componentsCount: number;
}

export interface CreateLecturerCourseGradeComponentRequest {
  courseDeliveryId: number;
  title: string;
  maxPoints: number;
  sortOrder: number;
  componentType: GradeComponentTypeValue;
}

export interface UpdateLecturerCourseGradeComponentRequest {
  id: number;
  title: string;
  maxPoints: number;
  sortOrder: number;
  componentType: GradeComponentTypeValue;
}

export interface SaveLecturerCourseGradeRequest {
  rows: Array<{
    courseGroupMemberId: number;
    entries: Array<{
      courseGradeComponentId: number;
      earnedPoints: number | null;
    }>;
  }>;
}

export function formatPointsDisplay(earned: number | null | undefined, max: number): string {
  if (earned === null || earned === undefined) {
    return `—/${formatPointValue(max)}`;
  }

  return `${formatPointValue(earned)}/${formatPointValue(max)}`;
}

export function formatPointValue(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1).replace(".", ",");
}

export function formatFinalGrade(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`;
}
