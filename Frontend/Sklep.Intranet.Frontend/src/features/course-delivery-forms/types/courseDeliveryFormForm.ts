import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseDeliveryFormFormState {
  id: number | null;
  name: string;
  hourlyRate: string;
}

export interface CourseDeliveryFormFiltersState {
  searchText: string;
}

export type CourseDeliveryFormSortKey = "id" | "name" | "hourlyRate";
export type CourseDeliveryFormSortDirection = SortDirection;
export type EditableCourseDeliveryFormField = "name" | "hourlyRate";

export const emptyCourseDeliveryFormFormState: CourseDeliveryFormFormState = {
  id: null,
  name: "",
  hourlyRate: "0",
};

export const initialCourseDeliveryFormFiltersState: CourseDeliveryFormFiltersState = {
  searchText: "",
};

export const numericCourseDeliveryFormSortKeys: readonly CourseDeliveryFormSortKey[] = [
  "id",
  "hourlyRate",
];
