import type { SortDirection } from "@/hooks/useSortableList";

export interface SemesterFormState {
  id: number | null;
  name: string;
  type: string;
  academicYearStart: string;
  academicYearEnd: string;
  startDate: string;
  endDate: string;
  enrollmentStartAt: string;
  enrollmentEndAt: string;
}

export interface SemesterFiltersState {
  searchText: string;
  typeFilter: string;
}

export type SemesterSortKey =
  | "id"
  | "name"
  | "type"
  | "academicYearStart"
  | "academicYearEnd"
  | "startDate"
  | "endDate"
  | "enrollmentStartAt"
  | "enrollmentEndAt";

export type SemesterSortDirection = SortDirection;
export type EditableSemesterField = keyof SemesterFormState;

export const emptySemesterFormState: SemesterFormState = {
  id: null,
  name: "",
  type: "0",
  academicYearStart: "",
  academicYearEnd: "",
  startDate: "",
  endDate: "",
  enrollmentStartAt: "",
  enrollmentEndAt: "",
};

export const initialSemesterFiltersState: SemesterFiltersState = {
  searchText: "",
  typeFilter: "",
};

export const numericSemesterSortKeys: SemesterSortKey[] = [
  "id",
  "academicYearStart",
  "academicYearEnd",
];
