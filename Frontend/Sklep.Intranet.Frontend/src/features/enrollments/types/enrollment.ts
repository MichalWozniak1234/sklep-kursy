export interface Enrollment {
  id: number;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  subjectCode: string;
  subjectTitle: string;
  semesterName: string;
  orderNumber: string;
  status: number;
  statusLabel: string;
  activatedAt: string;
  completedAt: string | null;
  expiresAt: string | null;
  createDatetimeAt: string;
}

export interface EnrollmentListItem {
  id: number;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  subjectId: number;
  subjectCode: string;
  subjectTitle: string;
  semesterName: string;
  orderNumber: string;
  status: number;
  statusLabel: string;
}

export interface UpdateEnrollmentStatusRequest {
  id: number;
  status: number;
  completedAt: string | null;
  expiresAt: string | null;
}
