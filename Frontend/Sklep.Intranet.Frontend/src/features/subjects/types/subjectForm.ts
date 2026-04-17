import type { SortDirection } from "@/hooks/useSortableList";

export interface SubjectFormState {
  id: number | null;
  code: string;
  title: string;
  description: string;
  isPromoted: string;
  categoryId: string;
  categoryName: string;
  courseCount: string;
  activeCourseCount: string;
}

export interface SubjectFiltersState {
  searchText: string;
  selectedCategoryId: string;
  promotionFilter: string;
}

export type SubjectSortKey =
  | "id"
  | "code"
  | "title"
  | "categoryName"
  | "isPromoted"
  | "courseCount"
  | "activeCourseCount";

export type SubjectSortDirection = SortDirection;
export type SubjectTab = "details" | "summary";

export type EditableSubjectField = Exclude<
  keyof SubjectFormState,
  "id" | "categoryName" | "courseCount" | "activeCourseCount"
>;

export const emptySubjectFormState: SubjectFormState = {
  id: null,
  code: "",
  title: "",
  description: "",
  isPromoted: "false",
  categoryId: "",
  categoryName: "",
  courseCount: "",
  activeCourseCount: "",
};

export const initialSubjectFiltersState: SubjectFiltersState = {
  searchText: "",
  selectedCategoryId: "",
  promotionFilter: "",
};

export const numericSubjectSortKeys: readonly SubjectSortKey[] = [
  "id",
  "courseCount",
  "activeCourseCount",
];
