import type { SortDirection } from "@/hooks/useSortableList";

export interface SubjectFormState {
  id: number | null;
  code: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  courseCount: string;
  activeCourseCount: string;
}

export interface SubjectFiltersState {
  searchText: string;
  selectedCategoryId: string;
}

export type SubjectSortKey =
  | "id"
  | "code"
  | "title"
  | "categoryName"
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
  categoryId: "",
  categoryName: "",
  courseCount: "",
  activeCourseCount: "",
};

export const initialSubjectFiltersState: SubjectFiltersState = {
  searchText: "",
  selectedCategoryId: "",
};

export const numericSubjectSortKeys: readonly SubjectSortKey[] = [
  "id",
  "courseCount",
  "activeCourseCount",
];
