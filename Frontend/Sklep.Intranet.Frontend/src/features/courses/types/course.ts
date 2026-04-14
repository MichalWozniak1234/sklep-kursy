export interface Course {
  id: number;
  code: string;
  title: string;
  description: string;
  price: number;
  categoryId: number;
  categoryName: string;
  lecturerId: number;
  lecturerFullName: string;
}

export interface CreateCourseRequest {
  code: string;
  title: string;
  description: string;
  price: number;
  categoryId: number;
  lecturerId: number;
}

export interface UpdateCourseRequest {
  id: number;
  code: string;
  title: string;
  description: string;
  price: number;
  categoryId: number;
  lecturerId: number;
}