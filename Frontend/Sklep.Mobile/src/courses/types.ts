export type CourseListItem = {
  id: number;
  title: string;
  categoryId: number;
  categoryName: string;
  price: number;
  durationMinutes: number | null;
  imageUrl?: string | null;
  isPromoted: boolean;
};

export type CourseDetail = {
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
};

export type CourseCategory = {
  id: number;
  name: string;
  icon: string;
};

export type CourseFilters = {
  categoryId?: number;
  promoted?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type PublicCourseScheduleItem = {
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
};
