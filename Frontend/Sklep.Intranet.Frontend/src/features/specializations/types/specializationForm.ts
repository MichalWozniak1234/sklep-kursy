import type { SortDirection } from "@/hooks/useSortableList";

export interface SpecializationFormState {
  id: number | null;
  name: string;
}

export interface SpecializationFiltersState {
  searchText: string;
}

export type SpecializationSortKey = "id" | "name";
export type SpecializationSortDirection = SortDirection;
export type EditableSpecializationField = "name";

export const emptySpecializationFormState: SpecializationFormState = {
  id: null,
  name: "",
};

export const initialSpecializationFiltersState: SpecializationFiltersState = {
  searchText: "",
};

export const numericSpecializationSortKeys: readonly SpecializationSortKey[] = ["id"];
