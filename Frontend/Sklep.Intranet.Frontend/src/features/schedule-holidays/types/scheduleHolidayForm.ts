import type { SortDirection } from "@/hooks/useSortableList";

export interface ScheduleHolidayFormState {
  id: number | null;
  date: string;
  name: string;
  isActive: boolean;
}

export interface ScheduleHolidayFiltersState {
  searchText: string;
}

export type ScheduleHolidaySortKey = "id" | "date" | "name";
export type ScheduleHolidaySortDirection = SortDirection;
export type EditableScheduleHolidayField = "date" | "name" | "isActive";

export const emptyScheduleHolidayFormState: ScheduleHolidayFormState = {
  id: null,
  date: "",
  name: "",
  isActive: true,
};

export const initialScheduleHolidayFiltersState: ScheduleHolidayFiltersState = {
  searchText: "",
};

export const numericScheduleHolidaySortKeys: readonly ScheduleHolidaySortKey[] = ["id"];
