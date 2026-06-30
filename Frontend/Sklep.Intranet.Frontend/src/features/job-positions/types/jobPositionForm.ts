export interface JobPositionFormState {
  id: number | null;
  name: string;
  code: string;
}

export type JobPositionSortKey = "id" | "name" | "code";
export type JobPositionSortDirection = "asc" | "desc";
export type EditableJobPositionField = Exclude<keyof JobPositionFormState, "id">;

export const emptyJobPositionFormState: JobPositionFormState = {
  id: null,
  name: "",
  code: "",
};

export const initialJobPositionFiltersState = {
  searchText: "",
};

export const numericJobPositionSortKeys: JobPositionSortKey[] = ["id"];
