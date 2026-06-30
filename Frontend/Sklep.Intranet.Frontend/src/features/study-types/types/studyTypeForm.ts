import type { SortDirection } from "@/hooks/useSortableList";

export interface StudyTypeFormState {
  id: number | null;
  name: string;
}

export interface StudyTypeFiltersState {
  searchText: string;
}

export type StudyTypeSortKey = "id" | "name";
export type StudyTypeSortDirection = SortDirection;
export type EditableStudyTypeField = "name";

export const emptyStudyTypeFormState: StudyTypeFormState = {
  id: null,
  name: "",
};

export const initialStudyTypeFiltersState: StudyTypeFiltersState = {
  searchText: "",
};

export const numericStudyTypeSortKeys: readonly StudyTypeSortKey[] = ["id"];
