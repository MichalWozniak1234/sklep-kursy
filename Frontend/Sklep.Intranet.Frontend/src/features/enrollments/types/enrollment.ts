export interface Enrollment {
  id: number;
  userId: number;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  courseEditionId: number;
  courseEditionCode: string;
  courseId: number;
  courseCode: string;
  courseTitle: string;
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
