export interface LecturerFormState {
  id: number | null;
  firstName: string;
  lastName: string;
}

export interface LecturerFiltersState {
  searchText: string;
  firstNameText: string;
  lastNameText: string;
}

export type LecturerSortKey = "id" | "firstName" | "lastName" | "fullName";
export type LecturerSortDirection = "asc" | "desc";
export type EditableLecturerField = keyof LecturerFormState;

export const emptyLecturerFormState: LecturerFormState = {
  id: null,
  firstName: "",
  lastName: "",
};

export const initialLecturerFiltersState: LecturerFiltersState = {
  searchText: "",
  firstNameText: "",
  lastNameText: "",
};

export const numericLecturerSortKeys: LecturerSortKey[] = ["id"];
