import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseDeliveryFormState {
  id: number | null;
  subjectDeliveryId: string;
  courseDeliveryFormId: string;
  lecturerId: string;
  durationHours: string;
  sortOrder: number;
  courseDeliveryFormName: string;
  lecturerFullName: string;
}

export interface CourseFormState {
  id: number | null;
  subjectId: string;
  semesterId: string;
  mainLecturerId: string;
  code: string;
  isActive: string;
  status: string;
  isPromoted: string;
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
  defaultLocation: string;
  defaultDeliveryMode: string;
  deliveries: CourseDeliveryFormState[];
  subjectDisplayName: string;
  semesterName: string;
  mainLecturerFullName: string;
  meetingCount: string;
  orderItemCount: string;
  enrollmentCount: string;
}

export interface CourseFiltersState {
  searchText: string;
  selectedSubjectId: string;
  selectedSemesterId: string;
  selectedStatus: string;
  activeFilter: string;
}

export type CourseSortKey =
  | "id"
  | "code"
  | "subjectTitle"
  | "semesterName"
  | "statusLabel"
  | "mainLecturerFullName"
  | "isPromoted"
  | "price"
  | "startDate"
  | "isActive";

export type CourseSortDirection = SortDirection;
export type CourseTab = "details" | "organization" | "summary";

export type EditableCourseField = Exclude<
  keyof CourseFormState,
  | "id"
  | "deliveries"
  | "subjectDisplayName"
  | "semesterName"
  | "mainLecturerFullName"
  | "meetingCount"
  | "orderItemCount"
  | "enrollmentCount"
  | "totalDurationHours"
>;

export const emptyCourseFormState: CourseFormState = {
  id: null,
  subjectId: "",
  semesterId: "",
  mainLecturerId: "",
  code: "",
  isActive: "true",
  status: "0",
  isPromoted: "false",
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
  defaultLocation: "",
  defaultDeliveryMode: "",
  deliveries: [],
  subjectDisplayName: "",
  semesterName: "",
  mainLecturerFullName: "",
  meetingCount: "",
  orderItemCount: "",
  enrollmentCount: "",
};

export const initialCourseFiltersState: CourseFiltersState = {
  searchText: "",
  selectedSubjectId: "",
  selectedSemesterId: "",
  selectedStatus: "",
  activeFilter: "",
};

export const numericCourseSortKeys: readonly CourseSortKey[] = ["id", "price"];

export const courseStatusOptions = [
  { value: "0", label: "Szkic" },
  { value: "1", label: "Opublikowane" },
  { value: "2", label: "Zapisy otwarte" },
  { value: "3", label: "Zapisy zamkniete" },
  { value: "4", label: "W trakcie" },
  { value: "5", label: "Zakonczone" },
  { value: "6", label: "Archiwalne" },
  { value: "7", label: "Anulowane" },
] as const;
