export interface StudentListItem {
  id: number;
  userId: string;
  studentNumber: string;
  fullName: string;
  email: string;
  studyMode: number;
  studyModeLabel: string;
  status: number;
  statusLabel: string;
  currentSemesterNumber: number;
  isUserActive: boolean;
  isEmailConfirmed: boolean;
}

export interface Student extends StudentListItem {
  userName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  pesel: string;
  birthDate: string | null;
  contactPhoneNumber: string;
  contactEmail: string;
  notes: string;
  primaryStudyPlanId: number | null;
  primaryStudyPlanName: string;
}

export interface StudentPickerItem {
  id: number;
  userId: string;
  studentNumber: string;
  fullName: string;
  email: string;
  studyMode: number;
  studyModeLabel: string;
  currentSemesterNumber: number;
}

export interface CreateStudentRequest {
  userId: string;
  userName: string;
  email: string;
  password: string;
  isEmailConfirmed: boolean;
  isUserActive: boolean;
  studentNumber: string;
  firstName: string;
  middleName: string;
  lastName: string;
  pesel: string;
  birthDate: string | null;
  contactPhoneNumber: string;
  contactEmail: string;
  studyMode: number;
  status: number;
  currentSemesterNumber: number;
  notes: string;
}

export interface UpdateStudentRequest extends Omit<CreateStudentRequest, "userId" | "password"> {
  id: number;
  primaryStudyPlanId: number | null;
}
