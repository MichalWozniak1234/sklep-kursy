import type { SortDirection } from "@/hooks/useSortableList";

export interface StudentGroupFormState {
  id: number | null;
  code: string;
  name: string;
  isActive: string;
  currentSemesterNumber: string;
  notes: string;
  studyPlanId: string;
  fromSemesterNumber: string;
  specializationId: string;
}

export interface StudentGroupFiltersState {
  searchText: string;
  activeFilter: string;
}

export type StudentGroupSortKey =
  | "id"
  | "code"
  | "name"
  | "currentSemesterNumber"
  | "activeMemberCount"
  | "isActive";

export type StudentGroupSortDirection = SortDirection;
export type EditableStudentGroupField = keyof Omit<StudentGroupFormState, "id">;

export const emptyStudentGroupFormState: StudentGroupFormState = {
  id: null,
  code: "",
  name: "",
  isActive: "true",
  currentSemesterNumber: "1",
  notes: "",
  studyPlanId: "",
  fromSemesterNumber: "",
  specializationId: "",
};

export const initialStudentGroupFiltersState: StudentGroupFiltersState = {
  searchText: "",
  activeFilter: "",
};

export const numericStudentGroupSortKeys: readonly StudentGroupSortKey[] = [
  "id",
  "currentSemesterNumber",
  "activeMemberCount",
];
