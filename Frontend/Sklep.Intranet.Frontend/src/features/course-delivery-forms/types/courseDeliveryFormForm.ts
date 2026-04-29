import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseDeliveryFormFormState {
  id: number | null;
  name: string;
}

export interface CourseDeliveryFormFiltersState {
  searchText: string;
}

export type CourseDeliveryFormSortKey = "id" | "name";
export type CourseDeliveryFormSortDirection = SortDirection;
export type EditableCourseDeliveryFormField = "name";

export const emptyCourseDeliveryFormFormState: CourseDeliveryFormFormState = {
  id: null,
  name: "",
};

export const initialCourseDeliveryFormFiltersState: CourseDeliveryFormFiltersState = {
  searchText: "",
};

export const numericCourseDeliveryFormSortKeys: readonly CourseDeliveryFormSortKey[] = ["id"];
