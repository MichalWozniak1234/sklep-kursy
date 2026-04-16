export interface Course {
  id: number;
  code: string;
  title: string;
  description: string;
  isPromoted: boolean;
  categoryId: number;
  categoryName: string;
  editionCount: number;
  activeEditionCount: number;
}

export interface CreateCourseRequest {
  code: string;
  title: string;
  description: string;
  isPromoted: boolean;
  categoryId: number;
}

export interface UpdateCourseRequest {
  id: number;
  code: string;
  title: string;
  description: string;
  isPromoted: boolean;
  categoryId: number;
}
