import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseFormState {
  id: number | null;
  code: string;
  title: string;
  description: string;
  isPromoted: string;
  categoryId: string;
  categoryName: string;
  editionCount: string;
  activeEditionCount: string;
}

export interface CourseFiltersState {
  searchText: string;
  selectedCategoryId: string;
  promotionFilter: string;
}

export type CourseSortKey =
  | "id"
  | "code"
  | "title"
  | "categoryName"
  | "isPromoted"
  | "editionCount"
  | "activeEditionCount";

export type CourseSortDirection = SortDirection;
export type CourseTab = "details" | "summary";

export type EditableCourseField = Exclude<
  keyof CourseFormState,
  "id" | "categoryName" | "editionCount" | "activeEditionCount"
>;

export const emptyCourseFormState: CourseFormState = {
  id: null,
  code: "",
  title: "",
  description: "",
  isPromoted: "false",
  categoryId: "",
  categoryName: "",
  editionCount: "",
  activeEditionCount: "",
};

export const initialCourseFiltersState: CourseFiltersState = {
  searchText: "",
  selectedCategoryId: "",
  promotionFilter: "",
};

export const numericCourseSortKeys: readonly CourseSortKey[] = [
  "id",
  "editionCount",
  "activeEditionCount",
];
