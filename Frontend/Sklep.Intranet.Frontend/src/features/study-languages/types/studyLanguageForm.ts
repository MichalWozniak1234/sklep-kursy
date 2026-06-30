import type { SortDirection } from "@/hooks/useSortableList";

export interface StudyLanguageFormState {
  id: number | null;
  name: string;
}

export interface StudyLanguageFiltersState {
  searchText: string;
}

export type StudyLanguageSortKey = "id" | "name";
export type StudyLanguageSortDirection = SortDirection;
export type EditableStudyLanguageField = "name";

export const emptyStudyLanguageFormState: StudyLanguageFormState = {
  id: null,
  name: "",
};

export const initialStudyLanguageFiltersState: StudyLanguageFiltersState = {
  searchText: "",
};

export const numericStudyLanguageSortKeys: readonly StudyLanguageSortKey[] = ["id"];
