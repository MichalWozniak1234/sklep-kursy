export interface CategoryFormState {
  id: number | null;
  name: string;
}

export interface CategoryFiltersState {
  searchText: string;
  startsWith: string;
  nameLength: string;
}

export type CategorySortKey = "id" | "name";
export type CategorySortDirection = "asc" | "desc";
export type EditableCategoryField = keyof CategoryFormState;

export const emptyCategoryFormState: CategoryFormState = {
  id: null,
  name: "",
};

export const initialCategoryFiltersState: CategoryFiltersState = {
  searchText: "",
  startsWith: "",
  nameLength: "all",
};

export const numericCategorySortKeys: CategorySortKey[] = ["id"];
