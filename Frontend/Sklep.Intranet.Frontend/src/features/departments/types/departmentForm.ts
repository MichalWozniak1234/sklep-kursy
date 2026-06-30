export interface DepartmentFormState {
  id: number | null;
  name: string;
  code: string;
}

export type DepartmentSortKey = "id" | "name" | "code";
export type DepartmentSortDirection = "asc" | "desc";
export type EditableDepartmentField = Exclude<keyof DepartmentFormState, "id">;

export const emptyDepartmentFormState: DepartmentFormState = {
  id: null,
  name: "",
  code: "",
};

export const initialDepartmentFiltersState = {
  searchText: "",
};

export const numericDepartmentSortKeys: DepartmentSortKey[] = ["id"];
