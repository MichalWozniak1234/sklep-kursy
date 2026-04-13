export interface Lecturer {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
}

export interface CreateLecturerRequest {
  firstName: string;
  lastName: string;
}

export interface UpdateLecturerRequest {
  id: number;
  firstName: string;
  lastName: string;
}
