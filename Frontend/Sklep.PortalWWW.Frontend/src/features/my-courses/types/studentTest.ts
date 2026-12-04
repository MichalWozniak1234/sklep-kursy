export interface StudentCourseTestListItem {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  courseDeliveryId: number | null;
  formName: string;
  title: string;
  dueDate: string | null;
  sortOrder: number;
  hasAttachment: boolean;
}
