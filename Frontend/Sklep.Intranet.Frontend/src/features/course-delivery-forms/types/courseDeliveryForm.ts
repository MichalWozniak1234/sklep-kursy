export interface CourseDeliveryForm {
  id: number;
  name: string;
  hourlyRate: number;
}

export interface CreateCourseDeliveryFormRequest {
  name: string;
  hourlyRate: number;
}

export interface UpdateCourseDeliveryFormRequest extends CreateCourseDeliveryFormRequest {
  id: number;
}
