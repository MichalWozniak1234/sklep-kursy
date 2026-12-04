import { apiRequest } from '@/api';
import type { MyAcademicSemester } from '@/my-courses/types';

export type LecturerCourseListItem = {
  courseId: number;
  title: string;
  code: string;
  categoryName: string;
  imageUrl: string | null;
  durationMinutes: number;
  semesterId: number;
  semesterName: string;
  enrolledStudentsCount: number;
  teachingRoleLabel: string;
};

export type LecturerCourseDetail = {
  courseId: number;
  title: string;
  code: string;
  subjectTitle: string;
  semesterName: string;
  categoryName: string;
  description: string;
  durationMinutes: number;
  enrolledStudentsCount: number;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  teachingRoleLabel: string;
  isMainLecturer: boolean;
  hasSyllabus?: boolean;
  deliveries: {
    id: number;
    formName: string;
    durationMinutes: number;
    sortOrder: number;
    isAssignedToCurrentLecturer: boolean;
  }[];
};

export type LecturerCourseMeetingListItem = {
  id: number;
  courseDeliveryId: number;
  formName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  status: number;
  topic: string;
  attendanceRecordedCount: number;
  attendanceTotalCount: number;
  presentCount: number;
  absentCount: number;
  excusedCount: number;
  canEditAttendance: boolean;
};

export type AttendanceStatusValue = 0 | 1 | 2 | null;

export type LecturerCourseMeetingAttendanceSheet = {
  meeting: {
    id: number;
    courseId: number;
    courseTitle: string;
    topic: string;
    startAt: string;
    canEditAttendance: boolean;
  };
  rows: {
    courseGroupMemberId: number;
    studentFullName: string;
    institutionalEmail: string;
    courseGroupName: string;
    status: AttendanceStatusValue;
    notes: string;
  }[];
  summary: {
    totalStudents: number;
    recordedCount: number;
    presentCount: number;
    absentCount: number;
    excusedCount: number;
    unmarkedCount: number;
  };
};

export type LecturerCourseTaskListItem = {
  id: number;
  courseDeliveryId: number;
  title: string;
  dueDate: string | null;
  sortOrder: number;
  hasAttachment: boolean;
  submittedCount: number;
  pendingReviewCount: number;
};

export type LecturerCourseTaskSubmissionsSummary = {
  taskId: number;
  taskTitle: string;
  maxPoints: number | null;
  totalStudents: number;
  submittedCount: number;
  gradedCount: number;
  pendingReviewCount: number;
  submissions: {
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
  }[];
};

export type LecturerCourseTaskSubmissionDetail = {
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
  attachments: { id: number; attachmentFileName: string; attachmentUrl: string }[];
};

export type LecturerCourseTestListItem = {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  courseDeliveryId: number;
  formName: string;
  title: string;
  dueDate: string | null;
  sortOrder: number;
  hasAttachment: boolean;
};

export type LecturerCourseTestDetail = LecturerCourseTestListItem & {
  content: string | null;
  attachmentFileName: string | null;
  attachmentUrl: string | null;
};

export type LecturerCoursesContext = {
  defaultSemesterId: number | null;
  academicSemesters: MyAcademicSemester[];
};

function query(params: Record<string, string | number | undefined | null>) {
  const parts = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export function getLecturerCoursesContext(token: string) {
  return apiRequest<LecturerCoursesContext>('/lecturer-courses/me/courses-context', { token });
}

export function getLecturerCourses(token: string, semesterId?: number) {
  return apiRequest<LecturerCourseListItem[]>(`/lecturer-courses/me${query({ semesterId })}`, {
    token,
  });
}

export function getLecturerCourseDetail(token: string, courseId: number) {
  return apiRequest<LecturerCourseDetail>(`/lecturer-courses/me/${courseId}`, { token });
}

export function getLecturerSyllabus(token: string, courseId: number) {
  return apiRequest<import('@/my-courses/syllabusTypes').CourseSyllabus>(
    `/lecturer-courses/me/${courseId}/syllabus`,
    { token },
  );
}

export function getLecturerMeetings(token: string, courseId: number, deliveryId?: number) {
  return apiRequest<LecturerCourseMeetingListItem[]>(
    `/lecturer-courses/me/${courseId}/meetings${query({ deliveryId })}`,
    { token },
  );
}

export function getAttendanceSheet(token: string, courseId: number, meetingId: number) {
  return apiRequest<LecturerCourseMeetingAttendanceSheet>(
    `/lecturer-courses/me/${courseId}/meetings/${meetingId}/attendance`,
    { token },
  );
}

export function saveAttendance(
  token: string,
  courseId: number,
  meetingId: number,
  rows: { courseGroupMemberId: number; status: AttendanceStatusValue; notes: string }[],
) {
  return apiRequest<LecturerCourseMeetingAttendanceSheet>(
    `/lecturer-courses/me/${courseId}/meetings/${meetingId}/attendance`,
    {
      method: 'PUT',
      token,
      body: { rows },
    },
  );
}

export function getLecturerTasks(token: string, courseId: number, deliveryId?: number) {
  return apiRequest<LecturerCourseTaskListItem[]>(
    `/lecturer-courses/me/${courseId}/tasks${query({ deliveryId })}`,
    { token },
  );
}

export function getLecturerTaskSubmissions(token: string, courseId: number, taskId: number) {
  return apiRequest<LecturerCourseTaskSubmissionsSummary>(
    `/lecturer-courses/me/${courseId}/tasks/${taskId}/submissions`,
    { token },
  );
}

export function getLecturerTaskSubmissionDetail(
  token: string,
  courseId: number,
  taskId: number,
  submissionId: number,
) {
  return apiRequest<LecturerCourseTaskSubmissionDetail>(
    `/lecturer-courses/me/${courseId}/tasks/${taskId}/submissions/${submissionId}`,
    { token },
  );
}

export function gradeLecturerSubmission(
  token: string,
  courseId: number,
  taskId: number,
  submissionId: number,
  body: { earnedPoints?: number | null; isPassed: boolean; feedback?: string },
) {
  return apiRequest<LecturerCourseTaskSubmissionDetail>(
    `/lecturer-courses/me/${courseId}/tasks/${taskId}/submissions/${submissionId}/grade`,
    {
      method: 'PUT',
      token,
      body,
    },
  );
}

export function getLecturerTests(token: string, courseId?: number) {
  if (courseId) {
    return apiRequest<LecturerCourseTestListItem[]>(`/lecturer-courses/me/${courseId}/tests`, {
      token,
    });
  }
  return apiRequest<{ items: LecturerCourseTestListItem[] }>(
    '/lecturer-courses/me/tests?page=1&pageSize=40',
    { token },
  ).then((result) => result.items);
}

export function getLecturerTestDetail(token: string, courseId: number, testId: number) {
  return apiRequest<LecturerCourseTestDetail>(`/lecturer-courses/me/${courseId}/tests/${testId}`, {
    token,
  });
}
