export interface EnrollmentStatusFormState {
  id: number | null;
  status: string;
  completedAt: string;
  expiresAt: string;
}

export interface EnrollmentFiltersState {
  searchText: string;
  statusFilter: string;
  buyerFilter: string;
  subjectFilter: string;
  semesterFilter: string;
}

export type EnrollmentSortKey =
  | "id"
  | "buyerFullName"
  | "subjectCode"
  | "subjectTitle"
  | "semesterName"
  | "statusLabel"
  | "progressPercentage";

export type EnrollmentSortDirection = "asc" | "desc";
export type EditableEnrollmentStatusField = keyof EnrollmentStatusFormState;

export const emptyEnrollmentStatusFormState: EnrollmentStatusFormState = {
  id: null,
  status: "0",
  completedAt: "",
  expiresAt: "",
};

export const initialEnrollmentFiltersState: EnrollmentFiltersState = {
  searchText: "",
  statusFilter: "",
  buyerFilter: "",
  subjectFilter: "",
  semesterFilter: "",
};

export const numericEnrollmentSortKeys: EnrollmentSortKey[] = [
  "id",
  "progressPercentage",
];

export const enrollmentStatusOptions = [
  { value: "0", label: "Aktywny" },
  { value: "1", label: "Ukonczony" },
  { value: "2", label: "Zablokowany" },
  { value: "3", label: "Wygasly" },
  { value: "4", label: "Anulowany" },
] as const;

