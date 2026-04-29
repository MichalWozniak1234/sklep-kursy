export interface CourseDeliveryForm {
  id: number;
  name: string;
}

export interface CreateCourseDeliveryFormRequest {
  name: string;
}

export interface UpdateCourseDeliveryFormRequest extends CreateCourseDeliveryFormRequest {
  id: number;
}
