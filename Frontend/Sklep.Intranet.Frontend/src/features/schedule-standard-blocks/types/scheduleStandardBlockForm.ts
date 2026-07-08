import type { SortDirection } from "@/hooks/useSortableList";

export interface ScheduleStandardBlockFormState {
  id: number | null;
  sortOrder: string;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface ScheduleStandardBlockFiltersState {
  searchText: string;
}

export type ScheduleStandardBlockSortKey = "id" | "sortOrder" | "label" | "startTime" | "endTime";
export type ScheduleStandardBlockSortDirection = SortDirection;
export type EditableScheduleStandardBlockField = "sortOrder" | "startTime" | "endTime" | "isActive";

export const emptyScheduleStandardBlockFormState: ScheduleStandardBlockFormState = {
  id: null,
  sortOrder: "0",
  startTime: "08:00",
  endTime: "10:15",
  isActive: true,
};

export const initialScheduleStandardBlockFiltersState: ScheduleStandardBlockFiltersState = {
  searchText: "",
};

export const numericScheduleStandardBlockSortKeys: readonly ScheduleStandardBlockSortKey[] = [
  "id",
  "sortOrder",
];
