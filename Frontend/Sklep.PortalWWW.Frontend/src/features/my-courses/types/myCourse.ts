export interface MyCourseListItem {
  enrollmentId: number;
  courseId: number;
  title: string;
  categoryName: string;
  imageUrl: string | null;
  durationMinutes: number;
  status: number;
  statusLabel: string;
  activatedAt: string;
  progressPercentage: number;
}
