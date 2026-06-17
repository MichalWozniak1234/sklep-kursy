export interface LecturerFormState {
  id: number | null;
  workerId: string;
  lecturerTitleId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  biography: string;
}

export interface LecturerFiltersState {
  searchText: string;
  firstNameText: string;
  lastNameText: string;
  lecturerTitleId: string;
}

export type LecturerSortKey =
  | "id"
  | "lecturerTitleName"
  | "firstName"
  | "lastName"
  | "email"
  | "phoneNumber"
  | "fullName";
export type LecturerSortDirection = "asc" | "desc";
export type EditableLecturerField = Exclude<keyof LecturerFormState, "id">;

export const emptyLecturerFormState: LecturerFormState = {
  id: null,
  workerId: "",
  lecturerTitleId: "",
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  biography: "",
};

export const initialLecturerFiltersState: LecturerFiltersState = {
  searchText: "",
  firstNameText: "",
  lastNameText: "",
  lecturerTitleId: "",
};

export const numericLecturerSortKeys: LecturerSortKey[] = ["id"];
