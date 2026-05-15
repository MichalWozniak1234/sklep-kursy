import { apiClient } from "@/api/axios";
import { toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import type {
  ScheduleCourseListItemDto,
  ScheduleGenerateCoursePreviewRequest,
  ScheduleGeneratePreviewResponseDto,
  ScheduleMeetingSaveItemDto,
  ScheduleMeetingDto,
  ScheduleRescheduleSuggestionDto,
  ScheduleSaveRequest,
  ScheduleValidationResultDto,
  ScheduleWeekResponseDto,
} from "@/features/schedule/types/schedule";

function appendIntArray(params: URLSearchParams, key: string, values: number[] | undefined) {
  if (!values?.length) {
    return;
  }

  for (const id of values) {
    params.append(key, String(id));
  }
}

export const scheduleApi = {
  async getWeekMeetings(args: {
    semesterId: number;
    weekStartUtc: Date | string;
    courseIds?: number[];
    courseGroupIds?: number[];
    lecturerIds?: number[];
    roomIds?: number[];
    statuses?: number[];
  }): Promise<ScheduleWeekResponseDto> {
    const weekStart =
      typeof args.weekStartUtc === "string" ? args.weekStartUtc : toLocalDateTimeString(args.weekStartUtc);
    const params = new URLSearchParams();
    params.set("semesterId", String(args.semesterId));
    params.set("weekStartUtc", weekStart);
    appendIntArray(params, "courseIds", args.courseIds);
    appendIntArray(params, "courseGroupIds", args.courseGroupIds);
    appendIntArray(params, "lecturerIds", args.lecturerIds);
    appendIntArray(params, "roomIds", args.roomIds);
    appendIntArray(params, "statuses", args.statuses);

    const response = await apiClient.get<ScheduleWeekResponseDto>(
      `/schedule/weeks?${params.toString()}`
    );
    return response.data;
  },

  async getCoursesForSemester(semesterId: number): Promise<ScheduleCourseListItemDto[]> {
    const response = await apiClient.get<ScheduleCourseListItemDto[]>(
      `/schedule/courses?semesterId=${semesterId}`
    );
    return response.data;
  },

  async getMeetingsForCourse(courseId: number): Promise<ScheduleMeetingDto[]> {
    const response = await apiClient.get<ScheduleMeetingDto[]>(`/schedule/courses/${courseId}`);
    return response.data;
  },

  async suggestReschedule(
    meetingId: number,
    semesterId: number
  ): Promise<ScheduleRescheduleSuggestionDto | null> {
    const response = await apiClient.post<ScheduleRescheduleSuggestionDto | null>(
      `/schedule/meetings/${meetingId}/reschedule-suggestion`,
      { semesterId }
    );
    return response.data;
  },

  async generateCoursePreview(
    courseId: number,
    semesterId: number,
    allowSmallerRooms = false,
    currentMeetings: ScheduleMeetingSaveItemDto[] = [],
    preferredCourseDeliveryId: number | null = null
  ): Promise<ScheduleGeneratePreviewResponseDto> {
    const request: ScheduleGenerateCoursePreviewRequest = {
      semesterId,
      allowSmallerRooms,
      useCurrentMeetings: true,
      preferredCourseDeliveryId,
      currentMeetings,
    };
    const response = await apiClient.post<ScheduleGeneratePreviewResponseDto>(
      `/schedule/courses/${courseId}/generate-preview`,
      request
    );
    return response.data;
  },

  async previewConflicts(request: ScheduleSaveRequest): Promise<ScheduleValidationResultDto> {
    const response = await apiClient.post<ScheduleValidationResultDto>(
      "/schedule/conflicts/preview",
      request
    );
    return response.data;
  },

  async save(request: ScheduleSaveRequest): Promise<ScheduleValidationResultDto> {
    const response = await apiClient.post<ScheduleValidationResultDto>("/schedule/save", request);
    return response.data;
  },
};
