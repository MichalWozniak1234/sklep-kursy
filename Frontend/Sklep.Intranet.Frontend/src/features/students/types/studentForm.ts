export interface StudentFormState {
  id: number | null;
  userName: string;
  email: string;
  password: string;
  isEmailConfirmed: string;
  isUserActive: string;
  studentNumber: string;
  firstName: string;
  middleName: string;
  lastName: string;
  pesel: string;
  birthDate: string;
  contactPhoneNumber: string;
  contactEmail: string;
  studyMode: string;
  status: string;
  currentSemesterNumber: string;
  notes: string;
  primaryStudyPlanId: string;
}

export type EditableStudentField = keyof Omit<StudentFormState, "id">;
export type StudentSortKey =
  | "id"
  | "studentNumber"
  | "fullName"
  | "email"
  | "studyModeLabel"
  | "statusLabel"
  | "currentSemesterNumber";

export const numericStudentSortKeys: StudentSortKey[] = [
  "id",
  "currentSemesterNumber",
];

export const emptyStudentFormState: StudentFormState = {
  id: null,
  userName: "",
  email: "",
  password: "",
  isEmailConfirmed: "true",
  isUserActive: "true",
  studentNumber: "",
  firstName: "",
  middleName: "",
  lastName: "",
  pesel: "",
  birthDate: "",
  contactPhoneNumber: "",
  contactEmail: "",
  studyMode: "1",
  status: "1",
  currentSemesterNumber: "1",
  notes: "",
  primaryStudyPlanId: "",
};
