export interface SubjectDelivery {
  id: number;
  courseDeliveryFormId: number;
  courseDeliveryFormName: string;
  durationMinutes: number;
  requiresComputerRoom: boolean;
  sortOrder: number;
}

export interface Subject {
  id: number;
  code: string;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  deliveries: SubjectDelivery[];
  totalDurationMinutes: number;
  suggestedPrice: number;
  ects: number | null;
  courseCount: number;
  activeCourseCount: number;
}

export interface SubjectListItem {
  id: number;
  code: string;
  title: string;
  categoryId: number;
  categoryName: string;
  totalDurationMinutes: number;
  suggestedPrice: number;
  courseCount: number;
  activeCourseCount: number;
}

export interface SubjectCourseSetupItem {
  id: number;
  code: string;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  suggestedPrice: number;
  deliveries: SubjectDelivery[];
}

export interface CreateSubjectDeliveryRequest {
  id?: number;
  courseDeliveryFormId: number;
  durationMinutes: number;
  requiresComputerRoom: boolean;
  sortOrder: number;
}

export interface CreateSubjectRequest {
  code: string;
  title: string;
  description: string;
  categoryId: number;
  ects: number | null;
  deliveries: CreateSubjectDeliveryRequest[];
}

export interface UpdateSubjectRequest extends CreateSubjectRequest {
  id: number;
}
