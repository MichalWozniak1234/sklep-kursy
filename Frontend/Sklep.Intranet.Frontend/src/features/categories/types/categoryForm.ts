export interface CategoryFormState {
  id: number | null;
  name: string;
  icon: string;
  isVisibleOnPortal: string;
}

export interface CategoryFiltersState {
  searchText: string;
  startsWith: string;
  nameLength: string;
}

export type CategorySortKey = "id" | "name";
export type CategorySortDirection = "asc" | "desc";
export type EditableCategoryField = keyof CategoryFormState;

export const categoryIconOptions = [
  { value: "bi-tag", label: "Etykieta" },
  { value: "bi-grid", label: "Siatka" },
  { value: "bi-star", label: "Gwiazdka" },
  { value: "bi-laptop", label: "Laptop" },
  { value: "bi-pc-display", label: "Komputer" },
  { value: "bi-code-slash", label: "Programowanie" },
  { value: "bi-people", label: "Ludzie" },
  { value: "bi-person-workspace", label: "Praca" },
  { value: "bi-briefcase", label: "Biznes" },
  { value: "bi-bank", label: "Prawo" },
  { value: "bi-book", label: "Ksiazka" },
  { value: "bi-mortarboard", label: "Edukacja" },
  { value: "bi-chat-square", label: "Komunikacja" },
  { value: "bi-heart-pulse", label: "Zdrowie" },
  { value: "bi-graph-up", label: "Analiza" },
  { value: "bi-shield-lock", label: "Bezpieczenstwo" },
  { value: "bi-cpu", label: "Technologia" },
  { value: "bi-lightbulb", label: "Pomysl" },
] as const;

export const emptyCategoryFormState: CategoryFormState = {
  id: null,
  name: "",
  icon: "bi-tag",
  isVisibleOnPortal: "true",
};

export const initialCategoryFiltersState: CategoryFiltersState = {
  searchText: "",
  startsWith: "",
  nameLength: "all",
};

export const numericCategorySortKeys: CategorySortKey[] = ["id"];
