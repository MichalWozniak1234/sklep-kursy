export interface CourseDeliveryLecturer {
  id: number;
  lecturerId: number;
  lecturerFullName: string;
  sortOrder: number;
}

export interface CourseDelivery {
  id: number;
  subjectDeliveryId: number;
  courseDeliveryFormId: number;
  courseDeliveryFormName: string;
  lecturers: CourseDeliveryLecturer[];
  durationMinutes: number;
  sortOrder: number;
}

export interface Course {
  id: number;
  subjectId: number;
  subjectCode: string;
  subjectTitle: string;
  semesterId: number;
  code: string;
  semesterName: string;
  mainLecturerId: number | null;
  mainLecturerFullName: string;
  isPromoted: boolean;
  price: number;
  capacity: number;
  enrollmentStartAt: string | null;
  enrollmentEndAt: string | null;
  defaultDeliveryMode: string;
  defaultLocation: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: number;
  statusLabel: string;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  isSubsidized: boolean;
  totalDurationMinutes: number;
  deliveries: CourseDelivery[];
  meetingCount: number;
  orderItemCount: number;
  enrollmentCount: number;
  occupiedSeats: number;
  availableSeats: number;
  isSoldOut: boolean;
}

export interface CourseListItem {
  id: number;
  subjectId: number;
  subjectCode: string;
  subjectTitle: string;
  semesterId: number;
  code: string;
  semesterName: string;
  mainLecturerId: number | null;
  mainLecturerFullName: string;
  isPromoted: boolean;
  price: number;
  capacity: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: number;
  statusLabel: string;
  meetingCount: number;
  orderItemCount: number;
  enrollmentCount: number;
  occupiedSeats: number;
  availableSeats: number;
  isSoldOut: boolean;
}

export interface CoursePickerItem {
  id: number;
  code: string;
  subjectCode: string;
  subjectTitle: string;
  semesterName: string;
  mainLecturerFullName: string;
  price: number;
  capacity: number;
  occupiedSeats: number;
  availableSeats: number;
  isAvailableForOrder: boolean;
  isActive: boolean;
  status: number;
  statusLabel: string;
}

export interface CreateCourseDeliveryRequest {
  id?: number;
  subjectDeliveryId: number;
  lecturers: CreateCourseDeliveryLecturerRequest[];
  sortOrder: number;
}

export interface CreateCourseDeliveryLecturerRequest {
  lecturerId: number;
  sortOrder: number;
}

export interface CreateCourseRequest {
  subjectId: number;
  semesterId: number;
  mainLecturerId: number | null;
  code: string;
  isActive: boolean;
  status: number;
  isPromoted: boolean;
  price: number;
  capacity: number;
  enrollmentStartAt: string | null;
  enrollmentEndAt: string | null;
  startDate: string;
  endDate: string;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  isSubsidized: boolean;
  defaultLocation: string;
  defaultDeliveryMode: string;
  deliveries: CreateCourseDeliveryRequest[];
}

export interface UpdateCourseRequest extends CreateCourseRequest {
  id: number;
}

export function isCourseAvailableForOrder(course: CoursePickerItem) {
  return course.isAvailableForOrder;
}

export function formatCourseOptionLabel(
  course: Pick<
    CourseListItem | CoursePickerItem,
    "code" | "subjectCode" | "subjectTitle" | "semesterName" | "mainLecturerFullName"
  >
) {
  const details = [course.code, course.semesterName, course.mainLecturerFullName].filter(Boolean);
  return `${course.subjectCode} - ${course.subjectTitle}${details.length > 0 ? ` | ${details.join(" | ")}` : ""}`;
}
