import type { SortDirection } from "@/hooks/useSortableList";

export interface CourseDeliveryLecturerFormState {
  lecturerId: string;
  lecturerFullName: string;
}

export interface CourseDeliveryFormState {
  id: number | null;
  subjectDeliveryId: string;
  courseDeliveryFormId: string;
  lecturers: CourseDeliveryLecturerFormState[];
  durationHours: string;
  sortOrder: number;
  courseDeliveryFormName: string;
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
  suggestedPrice: string;
  price: string;
  isPriceManuallyChanged: boolean;
  capacity: string;
  enrollmentStartAt: string;
  enrollmentEndAt: string;
  isEnrollmentStartManuallyChanged: boolean;
  isEnrollmentEndManuallyChanged: boolean;
  startDate: string;
  endDate: string;
  isStartDateManuallyChanged: boolean;
  isEndDateManuallyChanged: boolean;
  isCertified: string;
  isTranscriptAvailable: string;
  isSubsidized: string;
  totalDurationHours: string;
  defaultLocation: string;
  imageUrl: string;
  defaultDeliveryModeId: string;
  defaultDeliveryModeName: string;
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
  | "suggestedPrice"
  | "isPriceManuallyChanged"
  | "isEnrollmentStartManuallyChanged"
  | "isEnrollmentEndManuallyChanged"
  | "isStartDateManuallyChanged"
  | "isEndDateManuallyChanged"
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
  suggestedPrice: "0",
  price: "0",
  isPriceManuallyChanged: false,
  capacity: "1000",
  enrollmentStartAt: "",
  enrollmentEndAt: "",
  isEnrollmentStartManuallyChanged: false,
  isEnrollmentEndManuallyChanged: false,
  startDate: "",
  endDate: "",
  isStartDateManuallyChanged: false,
  isEndDateManuallyChanged: false,
  isCertified: "false",
  isTranscriptAvailable: "false",
  isSubsidized: "false",
  totalDurationHours: "0",
  defaultLocation: "",
  imageUrl: "",
  defaultDeliveryModeId: "",
  defaultDeliveryModeName: "",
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
