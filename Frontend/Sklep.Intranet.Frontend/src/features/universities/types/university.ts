export interface University {
  id: number;
  name: string;
}

export interface CreateUniversityRequest {
  name: string;
}

export interface UpdateUniversityRequest extends CreateUniversityRequest {
  id: number;
}
