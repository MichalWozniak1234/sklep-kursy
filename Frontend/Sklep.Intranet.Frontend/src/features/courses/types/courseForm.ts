import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseFormState {
  id: number | null;
  code: string;
  title: string;
  description: string;
  price: string;
  categoryId: string;
  lecturerId: string;
  categoryName: string;
  lecturerFullName: string;
}

export interface CourseFiltersState {
  maxPrice: string;
  minPrice: string;
  searchText: string;
  selectedCategoryId: string;
  selectedLecturerId: string;
}

export type CourseSortKey =
  | "id"
  | "code"
  | "title"
  | "price"
  | "categoryName"
  | "lecturerFullName";

export type CourseSortDirection = SortDirection;

export type EditableCourseField = Exclude<
  keyof CourseFormState,
  "id" | "categoryName" | "lecturerFullName"
>;

export const emptyCourseFormState: CourseFormState = {
  id: null,
  code: "",
  title: "",
  description: "",
  price: "",
  categoryId: "",
  lecturerId: "",
  categoryName: "",
  lecturerFullName: "",
};

export const initialCourseFiltersState: CourseFiltersState = {
  maxPrice: "",
  minPrice: "",
  searchText: "",
  selectedCategoryId: "",
  selectedLecturerId: "",
};

export const numericCourseSortKeys: readonly CourseSortKey[] = ["id", "price"];
