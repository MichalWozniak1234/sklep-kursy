export interface LecturerCourseListItem {
  courseId: number;
  title: string;
  code: string;
  categoryName: string;
  imageUrl: string | null;
  durationMinutes: number;
  semesterId: number;
  semesterName: string;
  enrolledStudentsCount: number;
  teachingRoleLabel: string;
}

export interface LecturerCourseDeliveryLecturer {
  lecturerId: number;
  lecturerFullName: string;
}

export interface LecturerCourseDelivery {
  id: number;
  formName: string;
  durationMinutes: number;
  sortOrder: number;
  isAssignedToCurrentLecturer: boolean;
  lecturers: LecturerCourseDeliveryLecturer[];
}

export interface LecturerCourseDetail {
  courseId: number;
  title: string;
  code: string;
  subjectTitle: string;
  semesterName: string;
  categoryName: string;
  description: string;
  durationMinutes: number;
  enrolledStudentsCount: number;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  teachingRoleLabel: string;
  isMainLecturer: boolean;
  hasSyllabus: boolean;
  deliveries: LecturerCourseDelivery[];
}
