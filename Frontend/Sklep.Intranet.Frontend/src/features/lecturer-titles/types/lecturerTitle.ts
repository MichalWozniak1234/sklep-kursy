export interface LecturerTitle {
  id: number;
  name: string;
}

export interface CreateLecturerTitleRequest {
  name: string;
}

export interface UpdateLecturerTitleRequest extends CreateLecturerTitleRequest {
  id: number;
}
