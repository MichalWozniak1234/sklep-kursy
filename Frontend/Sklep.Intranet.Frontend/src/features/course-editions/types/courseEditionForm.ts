import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseEditionFormState {
  id: number | null;
  courseId: string;
  semesterId: string;
  editionCode: string;
  isActive: string;
  status: string;
  price: string;
  capacity: string;
  enrollmentStartAt: string;
  enrollmentEndAt: string;
  startDate: string;
  endDate: string;
  isCertified: string;
  isTranscriptAvailable: string;
  isSubsidized: string;
  totalDurationHours: string;
  lectureDurationHours: string;
  exerciseDurationHours: string;
  projectDurationHours: string;
  defaultLocation: string;
  defaultDeliveryMode: string;
  mainLecturerId: string;
  exerciseLecturerId: string;
  projectSupervisorId: string;
  courseDisplayName: string;
  semesterName: string;
  mainLecturerFullName: string;
  exerciseLecturerFullName: string;
  projectSupervisorFullName: string;
  meetingCount: string;
  orderItemCount: string;
  enrollmentCount: string;
}

export interface CourseEditionFiltersState {
  searchText: string;
  selectedCourseId: string;
  selectedSemesterId: string;
  selectedStatus: string;
  activeFilter: string;
}

export type CourseEditionSortKey =
  | "id"
  | "editionCode"
  | "courseTitle"
  | "semesterName"
  | "statusLabel"
  | "mainLecturerFullName"
  | "price"
  | "startDate"
  | "isActive";

export type CourseEditionSortDirection = SortDirection;
export type CourseEditionTab = "details" | "organization" | "summary";

export type EditableCourseEditionField = Exclude<
  keyof CourseEditionFormState,
  | "id"
  | "courseDisplayName"
  | "semesterName"
  | "mainLecturerFullName"
  | "exerciseLecturerFullName"
  | "projectSupervisorFullName"
  | "meetingCount"
  | "orderItemCount"
  | "enrollmentCount"
>;

export const emptyCourseEditionFormState: CourseEditionFormState = {
  id: null,
  courseId: "",
  semesterId: "",
  editionCode: "",
  isActive: "true",
  status: "0",
  price: "0",
  capacity: "1000",
  enrollmentStartAt: "",
  enrollmentEndAt: "",
  startDate: "",
  endDate: "",
  isCertified: "false",
  isTranscriptAvailable: "false",
  isSubsidized: "false",
  totalDurationHours: "0",
  lectureDurationHours: "0",
  exerciseDurationHours: "0",
  projectDurationHours: "0",
  defaultLocation: "",
  defaultDeliveryMode: "",
  mainLecturerId: "",
  exerciseLecturerId: "",
  projectSupervisorId: "",
  courseDisplayName: "",
  semesterName: "",
  mainLecturerFullName: "",
  exerciseLecturerFullName: "",
  projectSupervisorFullName: "",
  meetingCount: "",
  orderItemCount: "",
  enrollmentCount: "",
};

export const initialCourseEditionFiltersState: CourseEditionFiltersState = {
  searchText: "",
  selectedCourseId: "",
  selectedSemesterId: "",
  selectedStatus: "",
  activeFilter: "",
};

export const numericCourseEditionSortKeys: readonly CourseEditionSortKey[] = [
  "id",
  "price",
];

export const courseEditionStatusOptions = [
  { value: "0", label: "Szkic" },
  { value: "1", label: "Opublikowane" },
  { value: "2", label: "Zapisy otwarte" },
  { value: "3", label: "Zapisy zamkniete" },
  { value: "4", label: "W trakcie" },
  { value: "5", label: "Zakonczone" },
  { value: "6", label: "Archiwalne" },
  { value: "7", label: "Anulowane" },
] as const;
