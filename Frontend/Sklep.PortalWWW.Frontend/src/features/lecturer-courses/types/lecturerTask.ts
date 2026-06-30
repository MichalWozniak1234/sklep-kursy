export interface LecturerCourseTaskListItem {
  id: number;
  courseDeliveryId: number;
  title: string;
  dueDate: string | null;
  sortOrder: number;
  hasAttachment: boolean;
  submittedCount: number;
  pendingReviewCount: number;
}

export interface LecturerCourseTaskDetail {
  id: number;
  courseId: number;
  courseDeliveryId: number;
  courseTitle: string;
  courseCode: string;
  formName: string;
  title: string;
  content: string;
  dueDate: string | null;
  sortOrder: number;
  attachmentFileName: string;
  attachmentUrl: string;
  maxPoints: number | null;
}

export interface CreateLecturerCourseTaskRequest {
  courseDeliveryId: number;
  title: string;
  content: string;
  dueDate?: string | null;
  sortOrder?: number;
  maxPoints?: number | null;
}

export interface UpdateLecturerCourseTaskRequest {
  id: number;
  title: string;
  content: string;
  dueDate?: string | null;
  sortOrder?: number;
  maxPoints?: number | null;
}

export interface LecturerCourseTaskSubmissionListItem {
  id: number;
  courseGroupMemberId: number;
  studentFullName: string;
  institutionalEmail: string;
  courseGroupName: string;
  hasSubmitted: boolean;
  submittedAt: string | null;
  isLate: boolean;
  hasAttachment: boolean;
  earnedPoints: number | null;
  isPassed: boolean | null;
  gradedAt: string | null;
}

export interface LecturerCourseTaskSubmissionDetail {
  id: number;
  courseTaskId: number;
  taskTitle: string;
  taskMaxPoints: number | null;
  courseGroupMemberId: number;
  studentFullName: string;
  institutionalEmail: string;
  courseGroupName: string;
  textContent: string;
  submittedAt: string;
  isLate: boolean;
  earnedPoints: number | null;
  feedback: string;
  isPassed: boolean | null;
  gradedAt: string | null;
  attachments: CourseTaskSubmissionAttachment[];
}

export interface CourseTaskSubmissionAttachment {
  id: number;
  attachmentFileName: string;
  attachmentUrl: string;
  uploadedAt: string;
}

export interface LecturerCourseTaskSubmissionsSummary {
  taskId: number;
  taskTitle: string;
  maxPoints: number | null;
  totalStudents: number;
  submittedCount: number;
  gradedCount: number;
  pendingReviewCount: number;
  submissions: LecturerCourseTaskSubmissionListItem[];
}

export interface GradeLecturerCourseTaskSubmissionRequest {
  earnedPoints?: number | null;
  isPassed: boolean;
  feedback?: string;
}

export interface LecturerCourseTestListItem {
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

export interface LecturerCourseTestDetail {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  courseDeliveryId: number | null;
  formName: string;
  title: string;
  content: string;
  dueDate: string | null;
  sortOrder: number;
  attachmentFileName: string;
  attachmentUrl: string;
}

export interface CreateLecturerCourseTestRequest {
  courseDeliveryId?: number | null;
  title: string;
  content: string;
  dueDate?: string | null;
  sortOrder?: number;
}

export interface UpdateLecturerCourseTestRequest {
  id: number;
  courseDeliveryId?: number | null;
  title: string;
  content: string;
  dueDate?: string | null;
  sortOrder?: number;
}
