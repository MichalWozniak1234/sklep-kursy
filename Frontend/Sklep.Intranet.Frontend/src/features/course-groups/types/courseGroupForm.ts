import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseGroupFormState {
  id: number | null;
  courseId: string;
  name: string;
  isActive: string;
  studentGroupIds: string[];
}

export interface CourseGroupFiltersState {
  searchText: string;
  selectedCourseId: string;
  activeFilter: string;
}

export type CourseGroupSortKey =
  | "id"
  | "courseCode"
  | "courseTitle"
  | "name"
  | "studentGroupCount"
  | "activeMemberCount"
  | "isActive";

export type CourseGroupSortDirection = SortDirection;
export type EditableCourseGroupField = "courseId" | "name" | "isActive" | "studentGroupIds";

export const emptyCourseGroupFormState: CourseGroupFormState = {
  id: null,
  courseId: "",
  name: "",
  isActive: "true",
  studentGroupIds: [],
};

export const initialCourseGroupFiltersState: CourseGroupFiltersState = {
  searchText: "",
  selectedCourseId: "",
  activeFilter: "",
};

export const numericCourseGroupSortKeys: readonly CourseGroupSortKey[] = [
  "id",
  "studentGroupCount",
  "activeMemberCount",
];
