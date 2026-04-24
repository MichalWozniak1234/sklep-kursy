export interface CourseDelivery {
  id: number;
  subjectDeliveryId: number;
  courseDeliveryFormId: number;
  courseDeliveryFormName: string;
  lecturerId: number | null;
  lecturerFullName: string;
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

export interface CreateCourseDeliveryRequest {
  id?: number;
  subjectDeliveryId: number;
  lecturerId: number | null;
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

const unavailableCourseStatuses = new Set([6, 7]);

export function isCourseAvailableForOrder(course: Course) {
  return course.isActive && !unavailableCourseStatuses.has(course.status) && !course.isSoldOut;
}

export function formatCourseOptionLabel(course: Course) {
  const details = [course.code, course.semesterName, course.mainLecturerFullName].filter(Boolean);
  return `${course.subjectCode} - ${course.subjectTitle}${details.length > 0 ? ` | ${details.join(" | ")}` : ""}`;
}
