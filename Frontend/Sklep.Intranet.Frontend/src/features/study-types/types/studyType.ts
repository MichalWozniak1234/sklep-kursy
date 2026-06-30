export interface StudyType {
  id: number;
  name: string;
}

export interface CreateStudyTypeRequest {
  name: string;
}

export interface UpdateStudyTypeRequest extends CreateStudyTypeRequest {
  id: number;
}
