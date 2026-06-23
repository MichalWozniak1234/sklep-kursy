export interface MyEnrollmentGradeComponent {
  id: number;
  title: string;
  maxPoints: number;
  componentType: number;
  myEarnedPoints: number | null;
  isFromTask: boolean;
}

export interface MyEnrollmentGradeSummary {
  totalEarned: number;
  totalMax: number;
  percentage: number;
  finalGrade: number;
  subjectEcts: number | null;
}

export interface MyEnrollmentGrades {
  courseId: number;
  courseDeliveryId: number;
  formName: string;
  components: MyEnrollmentGradeComponent[];
  summary: MyEnrollmentGradeSummary;
}

export interface MyEnrollmentGradeStats {
  componentsCount: number;
  totalEarned: number;
  totalMax: number;
  percentage: number;
  finalGrade: number;
  subjectEcts: number | null;
}

export function formatPointValue(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1).replace(".", ",");
}

export function formatPointsDisplay(earned: number | null | undefined, max: number): string {
  if (earned === null || earned === undefined) {
    return `—/${formatPointValue(max)}`;
  }

  return `${formatPointValue(earned)}/${formatPointValue(max)}`;
}

export function formatFinalGrade(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`;
}
