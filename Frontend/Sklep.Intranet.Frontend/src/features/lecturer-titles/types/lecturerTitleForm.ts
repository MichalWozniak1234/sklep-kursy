import type { SortDirection } from "@/hooks/useSortableList";

export interface LecturerTitleFormState {
  id: number | null;
  name: string;
}

export interface LecturerTitleFiltersState {
  searchText: string;
}

export type LecturerTitleSortKey = "id" | "name";
export type LecturerTitleSortDirection = SortDirection;
export type EditableLecturerTitleField = "name";

export const emptyLecturerTitleFormState: LecturerTitleFormState = {
  id: null,
  name: "",
};

export const initialLecturerTitleFiltersState: LecturerTitleFiltersState = {
  searchText: "",
};

export const numericLecturerTitleSortKeys: readonly LecturerTitleSortKey[] = ["id"];
