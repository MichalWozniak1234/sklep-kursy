export interface Lecturer {
  id: number;
  lecturerTitleId: number | null;
  lecturerTitleName: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  biography: string;
  fullName: string;
}

export interface CreateLecturerRequest {
  lecturerTitleId: number | null;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  biography: string;
}

export interface UpdateLecturerRequest {
  id: number;
  lecturerTitleId: number | null;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  biography: string;
}
