import type { SortDirection } from "@/hooks/useSortableList";

export interface SubjectDeliveryFormState {
  id: number | null;
  courseDeliveryFormId: string;
  durationHours: string;
  requiresComputerRoom: boolean;
  sortOrder: number;
  courseDeliveryFormName: string;
}

export interface SubjectFormState {
  id: number | null;
  code: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  ects: string;
  deliveries: SubjectDeliveryFormState[];
  totalDurationHours: string;
  courseCount: string;
  activeCourseCount: string;
}

export interface SubjectFiltersState {
  searchText: string;
  selectedCategoryIds: string[];
}

export type SubjectSortKey =
  | "id"
  | "code"
  | "title"
  | "categoryName"
  | "courseCount"
  | "activeCourseCount";

export type SubjectSortDirection = SortDirection;
export type SubjectTab = "details" | "organization" | "summary";

export type EditableSubjectField = Exclude<
  keyof SubjectFormState,
  "id" | "categoryName" | "deliveries" | "totalDurationHours" | "courseCount" | "activeCourseCount"
>;

export const emptySubjectFormState: SubjectFormState = {
  id: null,
  code: "",
  title: "",
  description: "",
  categoryId: "",
  categoryName: "",
  ects: "",
  deliveries: [],
  totalDurationHours: "0",
  courseCount: "",
  activeCourseCount: "",
};

export const initialSubjectFiltersState: SubjectFiltersState = {
  searchText: "",
  selectedCategoryIds: [],
};

export const numericSubjectSortKeys: readonly SubjectSortKey[] = [
  "id",
  "courseCount",
  "activeCourseCount",
];
