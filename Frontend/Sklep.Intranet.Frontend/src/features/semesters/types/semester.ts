export interface Semester {
  id: number;
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  startDate: string;
  endDate: string;
  enrollmentStartAt: string | null;
  enrollmentEndAt: string | null;
}

export interface CreateSemesterRequest {
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  startDate: string;
  endDate: string;
  enrollmentStartAt: string | null;
  enrollmentEndAt: string | null;
}

export interface UpdateSemesterRequest extends CreateSemesterRequest {
  id: number;
}

export const semesterTypeOptions = [
  { value: "0", label: "Zimowy" },
  { value: "1", label: "Letni" },
] as const;

export function getSemesterTypeLabel(type: number | string) {
  return semesterTypeOptions.find((option) => option.value === String(type))?.label ?? "-";
}
