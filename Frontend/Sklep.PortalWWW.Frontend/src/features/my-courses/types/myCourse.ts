export interface MyCourseListItem {
  enrollmentId: number;
  courseId: number;
  title: string;
  code: string;
  categoryName: string;
  imageUrl: string | null;
  durationMinutes: number;
  status: number;
  statusLabel: string;
  activatedAt: string;
  progressPercentage: number;
  semesterId?: number | null;
}

export interface MyCourseDeliveryLecturer {
  lecturerId: number;
  lecturerFullName: string;
}

export interface MyCourseDelivery {
  id: number;
  formName: string;
  durationMinutes: number;
  sortOrder: number;
  lecturers: MyCourseDeliveryLecturer[];
}

export interface MyCourseDetail {
  enrollmentId: number;
  courseId: number;
  title: string;
  code: string;
  subjectTitle: string;
  semesterName: string;
  categoryName: string;
  description: string;
  durationMinutes: number;
  status: number;
  statusLabel: string;
  activatedAt: string;
  progressPercentage: number;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  hasSyllabus: boolean;
  deliveries: MyCourseDelivery[];
}
