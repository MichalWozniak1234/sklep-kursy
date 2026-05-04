export interface SubjectDelivery {
  id: number;
  courseDeliveryFormId: number;
  courseDeliveryFormName: string;
  durationMinutes: number;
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
  courseCount: number;
  activeCourseCount: number;
}

export interface CreateSubjectDeliveryRequest {
  id?: number;
  courseDeliveryFormId: number;
  durationMinutes: number;
  sortOrder: number;
}

export interface CreateSubjectRequest {
  code: string;
  title: string;
  description: string;
  categoryId: number;
  deliveries: CreateSubjectDeliveryRequest[];
}

export interface UpdateSubjectRequest extends CreateSubjectRequest {
  id: number;
}
