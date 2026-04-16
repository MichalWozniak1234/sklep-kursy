export interface LecturerFormState {
  id: number | null;
  titlePrefix: string;
  firstName: string;
  lastName: string;
}

export interface LecturerFiltersState {
  searchText: string;
  firstNameText: string;
  lastNameText: string;
}

export type LecturerSortKey = "id" | "titlePrefix" | "firstName" | "lastName" | "fullName";
export type LecturerSortDirection = "asc" | "desc";
export type EditableLecturerField = keyof LecturerFormState;

export const emptyLecturerFormState: LecturerFormState = {
  id: null,
  titlePrefix: "",
  firstName: "",
  lastName: "",
};

export const initialLecturerFiltersState: LecturerFiltersState = {
  searchText: "",
  firstNameText: "",
  lastNameText: "",
};

export const numericLecturerSortKeys: LecturerSortKey[] = ["id"];
