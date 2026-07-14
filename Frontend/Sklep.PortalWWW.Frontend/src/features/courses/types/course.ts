export interface CourseListItem {
  id: number;
  title: string;
  categoryId: number;
  categoryName: string;
  price: number;
  imageUrl: string | null;
  durationMinutes: number | null;
  isPromoted: boolean;
}

export interface CourseDetail {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  categoryIcon: string;
  price: number;
  durationMinutes: number | null;
  imageUrl: string | null;
  isPromoted: boolean;
  code: string;
  statusLabel: string;
  startDate: string;
  endDate: string;
  enrollmentStartAt: string | null;
  enrollmentEndAt: string | null;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  isSubsidized: boolean;
}

export interface PublicCourseScheduleItem {
  id: number;
  courseDeliveryId: number;
  formName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  status: number;
  statusLabel: string;
  topic: string;
}
