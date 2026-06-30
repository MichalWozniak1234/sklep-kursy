export interface FieldOfStudy {
  id: number;
  name: string;
}

export interface CreateFieldOfStudyRequest {
  name: string;
}

export interface UpdateFieldOfStudyRequest extends CreateFieldOfStudyRequest {
  id: number;
}
