export interface LecturerCourseFinalGradeRow {
  courseGroupMemberId: number;
  studentFullName: string;
  institutionalEmail: string;
  courseGroupName: string;
  finalGradeValue: number | null;
  gradeLabel: string;
  issuedAt: string | null;
}

export interface LecturerCourseFinalGradeSheet {
  courseId: number;
  courseTitle: string;
  courseCode: string;
  semesterName: string;
  subjectEcts: number | null;
  mainLecturerFullName: string;
  canIssueFinalGrades: boolean;
  rows: LecturerCourseFinalGradeRow[];
}

export const FINAL_GRADE_OPTIONS = [
  { value: 2.0, label: "ndst (2,0)" },
  { value: 3.0, label: "dost (3,0)" },
  { value: 3.5, label: "+dost (3,5)" },
  { value: 4.0, label: "db (4,0)" },
  { value: 4.5, label: "+db (4,5)" },
  { value: 5.0, label: "bdb (5,0)" },
  { value: 5.5, label: "celujący (5,5)" },
] as const;
