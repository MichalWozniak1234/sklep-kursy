import type { SortDirection } from "@/hooks/useSortableList";

export interface FieldOfStudyFormState {
  id: number | null;
  name: string;
}

export interface FieldOfStudyFiltersState {
  searchText: string;
}

export type FieldOfStudySortKey = "id" | "name";
export type FieldOfStudySortDirection = SortDirection;
export type EditableFieldOfStudyField = "name";

export const emptyFieldOfStudyFormState: FieldOfStudyFormState = {
  id: null,
  name: "",
};

export const initialFieldOfStudyFiltersState: FieldOfStudyFiltersState = {
  searchText: "",
};

export const numericFieldOfStudySortKeys: readonly FieldOfStudySortKey[] = ["id"];
