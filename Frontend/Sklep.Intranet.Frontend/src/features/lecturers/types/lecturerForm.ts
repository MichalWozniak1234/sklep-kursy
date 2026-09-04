export interface LecturerFormState {
  id: number | null;
  workerId: string;
  workerFullName: string;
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
  | "fullName"
  | "workerFullName";
export type LecturerSortDirection = "asc" | "desc";
export type EditableLecturerField = Exclude<
  keyof LecturerFormState,
  "id" | "workerFullName"
>;

export const emptyLecturerFormState: LecturerFormState = {
  id: null,
  workerId: "",
  workerFullName: "",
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
