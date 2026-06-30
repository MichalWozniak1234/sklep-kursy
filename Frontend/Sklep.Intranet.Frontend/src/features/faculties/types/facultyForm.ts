import type { SortDirection } from "@/hooks/useSortableList";

export interface FacultyFormState {
  id: number | null;
  name: string;
}

export interface FacultyFiltersState {
  searchText: string;
}

export type FacultySortKey = "id" | "name";
export type FacultySortDirection = SortDirection;
export type EditableFacultyField = "name";

export const emptyFacultyFormState: FacultyFormState = {
  id: null,
  name: "",
};

export const initialFacultyFiltersState: FacultyFiltersState = {
  searchText: "",
};

export const numericFacultySortKeys: readonly FacultySortKey[] = ["id"];
