import { apiRequest } from '@/api';
import { hydrateMissingDeliveries, normalizeMyCourseList } from '@/my-courses/listMapper';
import type {
  MyCourseDetail,
  MyCoursesContext,
  MyEnrollmentFinalGradeListItem,
  MyEnrollmentGrades,
  MyEnrollmentGradeStats,
  MyStudyPlanDetail,
  MyStudyPlanListItem,
  MyStudyPlanSemesterDetail,
  StudentCourseAttendanceStats,
  StudentCourseMeetingDetail,
  StudentCourseMeetingListItem,
  StudentCourseTaskDetail,
  StudentCourseTaskListItem,
  StudentCourseTestDetail,
  StudentCourseTestListItem,
} from '@/my-courses/types';

function query(params: Record<string, string | number | undefined | null>) {
  const parts = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export async function getMyCourses(
  token: string,
  params?: {
    source?: string;
    studyPlanId?: number;
    programSemesterNumber?: number;
    academicSemesterId?: number;
    hydrateDeliveries?: boolean;
  },
) {
  const payload = await apiRequest<unknown>(
    `/enrollments/me${query({
      source: params?.source,
      studyPlanId: params?.studyPlanId,
      programSemesterNumber: params?.programSemesterNumber,
      academicSemesterId: params?.academicSemesterId,
    })}`,
    { token },
  );

  const courses = normalizeMyCourseList(payload);
  if (!params?.hydrateDeliveries) {
    return courses;
  }

  return hydrateMissingDeliveries(courses, (courseId) => getMyCourseDetail(token, courseId));
}

export function getMyCourseDetail(token: string, courseId: number) {
  return apiRequest<MyCourseDetail>(`/enrollments/me/courses/${courseId}`, { token });
}

export function getStudentSyllabus(token: string, courseId: number) {
  return apiRequest<import('@/my-courses/syllabusTypes').CourseSyllabus>(
    `/enrollments/me/courses/${courseId}/syllabus`,
    { token },
  );
}

export function getStudentMeetings(token: string, courseId: number, deliveryId?: number) {
  return apiRequest<StudentCourseMeetingListItem[]>(
    `/enrollments/me/courses/${courseId}/meetings${query({ deliveryId })}`,
    { token },
  );
}

export function getStudentMeetingDetail(token: string, courseId: number, meetingId: number) {
  return apiRequest<StudentCourseMeetingDetail>(
    `/enrollments/me/courses/${courseId}/meetings/${meetingId}`,
    { token },
  );
}

export function getAttendanceStats(token: string, courseId: number, deliveryId?: number) {
  return apiRequest<StudentCourseAttendanceStats>(
    `/enrollments/me/courses/${courseId}/attendance-stats${query({ deliveryId })}`,
    { token },
  );
}

export function getGlobalTasks(
  token: string,
  params?: {
    studyPlanId?: number;
    programSemesterNumber?: number;
    academicSemesterId?: number;
    tab?: string;
    limit?: number;
  },
) {
  return apiRequest<{ items: StudentCourseTaskListItem[]; totalCount: number }>(
    `/enrollments/me/tasks${query({
      studyPlanId: params?.studyPlanId,
      programSemesterNumber: params?.programSemesterNumber,
      academicSemesterId: params?.academicSemesterId,
      tab: params?.tab,
      limit: params?.limit ?? (params?.tab === 'recent' ? 10 : undefined),
    })}`,
    { token },
  );
}

export function getCourseTasks(token: string, courseId: number, deliveryId?: number) {
  return apiRequest<StudentCourseTaskListItem[]>(
    `/enrollments/me/courses/${courseId}/tasks${query({ deliveryId })}`,
    { token },
  );
}

export function getTaskDetail(token: string, courseId: number, taskId: number) {
  return apiRequest<StudentCourseTaskDetail>(
    `/enrollments/me/courses/${courseId}/tasks/${taskId}`,
    { token },
  );
}

export function submitTask(token: string, courseId: number, taskId: number, textContent: string) {
  return apiRequest<StudentCourseTaskDetail>(
    `/enrollments/me/courses/${courseId}/tasks/${taskId}/submission`,
    {
      method: 'POST',
      token,
      body: { textContent },
    },
  );
}

export function uploadTaskAttachment(
  token: string,
  courseId: number,
  taskId: number,
  file: { uri: string; name: string; mimeType?: string | null },
) {
  const formData = new FormData();
  formData.append(
    'file',
    {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/octet-stream',
    } as unknown as Blob,
  );
  return apiRequest<StudentCourseTaskDetail>(
    `/enrollments/me/courses/${courseId}/tasks/${taskId}/submission/attachment`,
    {
      method: 'POST',
      token,
      body: formData,
    },
  );
}

export function getMyTests(token: string) {
  return apiRequest<{ items: StudentCourseTestListItem[] }>(
    '/enrollments/me/tests?page=1&pageSize=40',
    { token },
  ).then((result) => result.items);
}

export function getCourseTests(token: string, courseId: number) {
  return apiRequest<StudentCourseTestListItem[]>(`/enrollments/me/courses/${courseId}/tests`, {
    token,
  });
}

export function getTestDetail(token: string, courseId: number, testId: number) {
  return apiRequest<StudentCourseTestDetail>(
    `/enrollments/me/courses/${courseId}/tests/${testId}`,
    { token },
  );
}

export function getCourseGrades(token: string, courseId: number, deliveryId: number) {
  return apiRequest<MyEnrollmentGrades>(
    `/enrollments/me/courses/${courseId}/grades${query({ deliveryId })}`,
    { token },
  );
}

export function getGradeStats(token: string, courseId: number, deliveryId: number) {
  return apiRequest<MyEnrollmentGradeStats>(
    `/enrollments/me/courses/${courseId}/grade-stats${query({ deliveryId })}`,
    { token },
  );
}

export function getFinalGrades(
  token: string,
  params: { studyPlanId: number; programSemesterNumber: number },
) {
  return apiRequest<MyEnrollmentFinalGradeListItem[]>(
    `/enrollments/me/final-grades${query({
      studyPlanId: params.studyPlanId,
      programSemesterNumber: params.programSemesterNumber,
    })}`,
    { token },
  );
}

export function getMyCoursesContext(token: string, studyPlanId?: number) {
  return apiRequest<MyCoursesContext>(
    `/enrollments/me/courses-context${query({ studyPlanId })}`,
    { token },
  );
}

export async function getProgramCoursesCount(token: string) {
  const payload = await apiRequest<{ programCoursesCount: number }>(
    '/enrollments/me/program-courses-count',
    { token },
  );
  return payload.programCoursesCount;
}

export function pickCourseDeliveryId(
  deliveries: { id: number }[],
  preferredId?: number | null,
) {
  if (preferredId && deliveries.some((item) => item.id === preferredId)) {
    return preferredId;
  }
  return deliveries[0]?.id ?? null;
}

export function getMyStudyPlans(token: string) {
  return apiRequest<MyStudyPlanListItem[]>('/enrollments/me/study-plans', { token });
}

export function getMyStudyPlanDetail(token: string, planId: number) {
  return apiRequest<MyStudyPlanDetail>(`/enrollments/me/study-plans/${planId}`, { token });
}

export function getMyStudyPlanSemester(token: string, planId: number, semesterNumber: number) {
  return apiRequest<MyStudyPlanSemesterDetail>(
    `/enrollments/me/study-plans/${planId}/semesters/${semesterNumber}`,
    { token },
  );
}
