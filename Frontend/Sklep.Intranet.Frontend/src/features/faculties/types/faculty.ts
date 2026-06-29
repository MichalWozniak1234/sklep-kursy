export interface Faculty {
  id: number;
  name: string;
}

export interface CreateFacultyRequest {
  name: string;
}

export interface UpdateFacultyRequest extends CreateFacultyRequest {
  id: number;
}
