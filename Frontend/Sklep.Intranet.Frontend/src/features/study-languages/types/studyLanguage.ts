export interface StudyLanguage {
  id: number;
  name: string;
}

export interface CreateStudyLanguageRequest {
  name: string;
}

export interface UpdateStudyLanguageRequest extends CreateStudyLanguageRequest {
  id: number;
}
