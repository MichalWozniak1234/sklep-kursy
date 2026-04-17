export interface Subject {
  id: number;
  code: string;
  title: string;
  description: string;
  isPromoted: boolean;
  categoryId: number;
  categoryName: string;
  courseCount: number;
  activeCourseCount: number;
}

export interface CreateSubjectRequest {
  code: string;
  title: string;
  description: string;
  isPromoted: boolean;
  categoryId: number;
}

export interface UpdateSubjectRequest extends CreateSubjectRequest {
  id: number;
}
