import type { SortDirection } from "@/hooks/useSortableList";

export interface UniversityFormState {
  id: number | null;
  name: string;
}

export interface UniversityFiltersState {
  searchText: string;
}

export type UniversitySortKey = "id" | "name";
export type UniversitySortDirection = SortDirection;
export type EditableUniversityField = "name";

export const emptyUniversityFormState: UniversityFormState = {
  id: null,
  name: "",
};

export const initialUniversityFiltersState: UniversityFiltersState = {
  searchText: "",
};

export const numericUniversitySortKeys: readonly UniversitySortKey[] = ["id"];
