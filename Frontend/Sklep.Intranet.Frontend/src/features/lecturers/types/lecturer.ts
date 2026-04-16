export interface Lecturer {
  id: number;
  titlePrefix: string;
  firstName: string;
  lastName: string;
  fullName: string;
}

export interface CreateLecturerRequest {
  titlePrefix: string;
  firstName: string;
  lastName: string;
}

export interface UpdateLecturerRequest {
  id: number;
  titlePrefix: string;
  firstName: string;
  lastName: string;
}
