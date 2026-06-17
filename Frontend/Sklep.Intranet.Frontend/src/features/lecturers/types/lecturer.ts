export interface Lecturer {
  id: number;
  workerId: number | null;
  workerFullName: string;
  lecturerTitleId: number | null;
  lecturerTitleName: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  biography: string;
  fullName: string;
}

export interface LecturerListItem {
  id: number;
  workerId: number | null;
  workerFullName: string;
  lecturerTitleId: number | null;
  lecturerTitleName: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  fullName: string;
}

export interface LecturerPickerItem {
  id: number;
  fullName: string;
  lecturerTitleName: string;
}

export interface CreateLecturerRequest {
  workerId: number | null;
  lecturerTitleId: number | null;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  biography: string;
}

export interface UpdateLecturerRequest extends CreateLecturerRequest {
  id: number;
}
