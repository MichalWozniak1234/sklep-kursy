import { apiRequest } from '@/api';

export type PortalScheduleMeetingItem = {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  courseDeliveryId: number;
  courseDeliveryFormName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  status: number;
  statusLabel: string;
  topic: string;
  sourceKinds: string[];
};

export type PortalScheduleWeekResponse = {
  weekStartUtc: string;
  weekEndUtc: string;
  items: PortalScheduleMeetingItem[];
};

export type PortalScheduleSemester = {
  id: number;
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  isCurrent: boolean;
  startDate: string;
  endDate: string;
};

export type PortalScheduleSemestersResponse = {
  semesters: PortalScheduleSemester[];
  defaultSemesterId: number | null;
};

export type PortalScheduleScope = 'my' | 'lecturer' | 'group' | 'room';

export type PortalScheduleRangeResponse = {
  semesterId: number;
  semesterName: string;
  rangeStartUtc: string;
  rangeEndUtc: string;
  items: PortalScheduleMeetingItem[];
};

function query(params: Record<string, string | number | undefined | null>) {
  const parts = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export function getMyScheduleSemesters(token: string) {
  return apiRequest<PortalScheduleSemestersResponse>('/schedule/me/semesters', { token });
}

export function getMyScheduleRange(
  token: string,
  args: {
    semesterId: number;
    scope: PortalScheduleScope;
    lecturerId?: number;
    studentGroupId?: number;
    roomId?: number;
  },
) {
  return apiRequest<PortalScheduleRangeResponse>(
    `/schedule/me/range${query({
      semesterId: args.semesterId,
      scope: args.scope,
      lecturerId: args.lecturerId,
      studentGroupId: args.studentGroupId,
      roomId: args.roomId,
    })}`,
    { token },
  );
}

/** Kept for callers that still want a week slice; backend resolves default semester. */
export function getMyScheduleWeek(token: string, weekStartUtc?: string) {
  const queryString = weekStartUtc ? `?weekStartUtc=${encodeURIComponent(weekStartUtc)}` : '';
  return apiRequest<PortalScheduleWeekResponse>(`/schedule/me/week${queryString}`, { token });
}

export async function loadMyScheduleScope(
  token: string,
  semesterId?: number | null,
): Promise<{
  semesterId: number | null;
  semesterName: string;
  semesters: PortalScheduleSemester[];
  items: PortalScheduleMeetingItem[];
}> {
  const { semesters, defaultSemesterId } = await getMyScheduleSemesters(token);
  const resolvedId =
    (semesterId && semesters.some((item) => item.id === semesterId) ? semesterId : null) ??
    defaultSemesterId ??
    null;

  if (!resolvedId) {
    return { semesterId: null, semesterName: '', semesters, items: [] };
  }

  const range = await getMyScheduleRange(token, { semesterId: resolvedId, scope: 'my' });
  return {
    semesterId: resolvedId,
    semesterName: range.semesterName,
    semesters,
    items: range.items,
  };
}
