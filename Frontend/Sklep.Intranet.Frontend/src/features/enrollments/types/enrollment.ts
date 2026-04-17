export interface Enrollment {
  id: number;
  userId: number;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  courseId: number;
  courseCode: string;
  subjectId: number;
  subjectCode: string;
  subjectTitle: string;
  semesterName: string;
  orderItemId: number;
  orderNumber: string;
  status: number;
  statusLabel: string;
  progressPercentage: number;
  activatedAt: string;
  completedAt: string | null;
  expiresAt: string | null;
  createDatetimeAt: string;
}

export interface UpdateEnrollmentStatusRequest {
  id: number;
  status: number;
  completedAt: string | null;
  expiresAt: string | null;
}
