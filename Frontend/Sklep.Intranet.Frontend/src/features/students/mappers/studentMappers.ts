import type {
  CreateStudentRequest,
  Student,
  StudentListItem,
  UpdateStudentRequest,
} from "@/features/students/types/student";
import type { StudentFormState } from "@/features/students/types/studentForm";

export function toStudentFormState(student: Student | StudentListItem): StudentFormState {
  return {
    id: student.id,
    userName: "userName" in student ? student.userName : "",
    email: student.email,
    password: "",
    isEmailConfirmed: student.isEmailConfirmed ? "true" : "false",
    isUserActive: student.isUserActive ? "true" : "false",
    studentNumber: student.studentNumber,
    firstName: "firstName" in student ? student.firstName : "",
    middleName: "middleName" in student ? student.middleName : "",
    lastName: "lastName" in student ? student.lastName : "",
    pesel: "pesel" in student ? student.pesel : "",
    birthDate: "birthDate" in student ? student.birthDate ?? "" : "",
    contactPhoneNumber: "contactPhoneNumber" in student ? student.contactPhoneNumber : "",
    contactEmail: "contactEmail" in student ? student.contactEmail : "",
    studyMode: String(student.studyMode),
    status: String(student.status),
    currentSemesterNumber: String(student.currentSemesterNumber),
    notes: "notes" in student ? student.notes : "",
    primaryStudyPlanId:
      "primaryStudyPlanId" in student && student.primaryStudyPlanId
        ? String(student.primaryStudyPlanId)
        : "",
  };
}

export function toCreateStudentRequest(formState: StudentFormState): CreateStudentRequest {
  return {
    userId: "",
    userName: formState.userName.trim(),
    email: formState.email.trim(),
    password: formState.password,
    isEmailConfirmed: formState.isEmailConfirmed === "true",
    isUserActive: formState.isUserActive === "true",
    studentNumber: formState.studentNumber.trim(),
    firstName: formState.firstName.trim(),
    middleName: formState.middleName.trim(),
    lastName: formState.lastName.trim(),
    pesel: formState.pesel.trim(),
    birthDate: formState.birthDate || null,
    contactPhoneNumber: formState.contactPhoneNumber.trim(),
    contactEmail: formState.contactEmail.trim(),
    studyMode: Number(formState.studyMode),
    status: Number(formState.status),
    currentSemesterNumber: Number(formState.currentSemesterNumber || 1),
    notes: formState.notes.trim(),
  };
}

export function toUpdateStudentRequest(formState: StudentFormState): UpdateStudentRequest {
  if (formState.id === null) {
    throw new Error("Missing student id.");
  }

  const request = toCreateStudentRequest(formState);
  return {
    id: formState.id,
    userName: request.userName,
    email: request.email,
    isEmailConfirmed: request.isEmailConfirmed,
    isUserActive: request.isUserActive,
    studentNumber: request.studentNumber,
    firstName: request.firstName,
    middleName: request.middleName,
    lastName: request.lastName,
    pesel: request.pesel,
    birthDate: request.birthDate,
    contactPhoneNumber: request.contactPhoneNumber,
    contactEmail: request.contactEmail,
    studyMode: request.studyMode,
    status: request.status,
    currentSemesterNumber: request.currentSemesterNumber,
    notes: request.notes,
    primaryStudyPlanId: formState.primaryStudyPlanId
      ? Number(formState.primaryStudyPlanId)
      : null,
  };
}

export function toStudentListItem(student: Student): StudentListItem {
  return {
    id: student.id,
    userId: student.userId,
    studentNumber: student.studentNumber,
    fullName: student.fullName,
    email: student.email,
    studyMode: student.studyMode,
    studyModeLabel: student.studyModeLabel,
    status: student.status,
    statusLabel: student.statusLabel,
    currentSemesterNumber: student.currentSemesterNumber,
    isUserActive: student.isUserActive,
    isEmailConfirmed: student.isEmailConfirmed,
  };
}

export function getStudentValidationResult(formState: StudentFormState) {
  const fieldErrors: Record<string, string> = {};

  if (!formState.userName.trim()) fieldErrors.userName = "Uzupelnij login.";
  if (!formState.email.trim()) fieldErrors.email = "Uzupelnij e-mail.";
  if (formState.id === null && !formState.password.trim()) fieldErrors.password = "Uzupelnij haslo.";
  if (!formState.studentNumber.trim()) fieldErrors.studentNumber = "Uzupelnij numer albumu.";
  if (!formState.firstName.trim()) fieldErrors.firstName = "Uzupelnij imie.";
  if (!formState.lastName.trim()) fieldErrors.lastName = "Uzupelnij nazwisko.";
  if (!Number.isInteger(Number(formState.currentSemesterNumber)) || Number(formState.currentSemesterNumber) <= 0) {
    fieldErrors.currentSemesterNumber = "Semestr musi byc dodatnia liczba calkowita.";
  }

  return {
    fieldErrors,
    message: Object.keys(fieldErrors).length > 0 ? "Popraw dane studenta." : "",
  };
}

export function getStudentsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }

  return fallbackMessage;
}
