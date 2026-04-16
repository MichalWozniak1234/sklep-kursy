export interface CourseEdition {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  semesterId: number;
  editionCode: string;
  semesterName: string;
  mainLecturerId: number | null;
  mainLecturerFullName: string;
  exerciseLecturerId: number | null;
  exerciseLecturerFullName: string;
  projectSupervisorId: number | null;
  projectSupervisorFullName: string;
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
  lectureDurationMinutes: number;
  exerciseDurationMinutes: number;
  projectDurationMinutes: number;
  meetingCount: number;
  orderItemCount: number;
  enrollmentCount: number;
}

export interface CreateCourseEditionRequest {
  courseId: number;
  semesterId: number;
  editionCode: string;
  isActive: boolean;
  status: number;
  price: number;
  capacity: number;
  enrollmentStartAt: string | null;
  enrollmentEndAt: string | null;
  startDate: string;
  endDate: string;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  isSubsidized: boolean;
  totalDurationMinutes: number;
  lectureDurationMinutes: number;
  exerciseDurationMinutes: number;
  projectDurationMinutes: number;
  defaultLocation: string;
  defaultDeliveryMode: string;
  mainLecturerId: number;
  exerciseLecturerId: number | null;
  projectSupervisorId: number | null;
}

export interface UpdateCourseEditionRequest extends CreateCourseEditionRequest {
  id: number;
}

const unavailableCourseEditionStatuses = new Set([6, 7]);

export function isCourseEditionAvailableForOrder(courseEdition: CourseEdition) {
  return courseEdition.isActive && !unavailableCourseEditionStatuses.has(courseEdition.status);
}

export function formatCourseEditionOptionLabel(courseEdition: CourseEdition) {
  const details = [
    courseEdition.editionCode,
    courseEdition.semesterName,
    courseEdition.mainLecturerFullName,
  ].filter(Boolean);

  return `${courseEdition.courseCode} - ${courseEdition.courseTitle}${
    details.length > 0 ? ` | ${details.join(" | ")}` : ""
  }`;
}
