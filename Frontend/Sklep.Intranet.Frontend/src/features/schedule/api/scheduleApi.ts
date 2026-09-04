import { apiClient } from "@/api/axios";
import { toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";
import type {
  ScheduleCourseListItemDto,
  ScheduleExportFile,
  ScheduleExportRequest,
  ScheduleGenerateCoursePreviewRequest,
  ScheduleGeneratePreviewResponseDto,
  ScheduleMeetingSaveItemDto,
  ScheduleMeetingDto,
  ScheduleRangeResponseDto,
  ScheduleRescheduleSuggestionDto,
  ScheduleSaveRequest,
  ScheduleValidationResultDto,
  ScheduleWeekResponseDto,
  ScheduleWizardBlockAvailabilityRequest,
  ScheduleWizardBlockAvailabilityResponseDto,
  ScheduleSettingsDto,
  ScheduleFilterCourseGroupDto,
  ScheduleFilterStudentGroupDto,
  ScheduleRoomOccupancyDto,
  ScheduleCourseContextDto,
} from "@/features/schedule/types/schedule";

function appendIntArray(params: URLSearchParams, key: string, values: number[] | undefined) {
  if (!values?.length) {
    return;
  }

  for (const id of values) {
    params.append(key, String(id));
  }
}

function getFileNameFromContentDisposition(value: unknown, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const utfMatch = /filename\*=UTF-8''([^;]+)/i.exec(value);
  if (utfMatch?.[1]) {
    return decodeURIComponent(utfMatch[1]);
  }

  const match = /filename="?([^";]+)"?/i.exec(value);
  return match?.[1] ?? fallback;
}

export const scheduleApi = {
  async getScheduleSettings(): Promise<ScheduleSettingsDto> {
    const response = await apiClient.get<ScheduleSettingsDto>("/schedule/settings");
    return response.data;
  },

  async getWeekMeetings(args: {
    semesterId: number;
    weekStartUtc: Date | string;
    courseIds?: number[];
    courseGroupIds?: number[];
    studentGroupIds?: number[];
    studentProfileIds?: number[];
    lecturerIds?: number[];
    roomIds?: number[];
    statuses?: number[];
    timeGridIds?: number[];
  }): Promise<ScheduleWeekResponseDto> {
    const weekStart =
      typeof args.weekStartUtc === "string" ? args.weekStartUtc : toLocalDateTimeString(args.weekStartUtc);
    const params = new URLSearchParams();
    params.set("semesterId", String(args.semesterId));
    params.set("weekStartUtc", weekStart);
    appendIntArray(params, "courseIds", args.courseIds);
    appendIntArray(params, "courseGroupIds", args.courseGroupIds);
    appendIntArray(params, "studentGroupIds", args.studentGroupIds);
    appendIntArray(params, "studentProfileIds", args.studentProfileIds);
    appendIntArray(params, "lecturerIds", args.lecturerIds);
    appendIntArray(params, "roomIds", args.roomIds);
    appendIntArray(params, "statuses", args.statuses);
    appendIntArray(params, "timeGridIds", args.timeGridIds);

    const response = await apiClient.get<ScheduleWeekResponseDto>(
      `/schedule/weeks?${params.toString()}`
    );
    return response.data;
  },

  async getRangeMeetings(args: {
    semesterId: number;
    dateFromUtc: Date | string;
    dateToUtc: Date | string;
    courseIds?: number[];
    courseGroupIds?: number[];
    studentGroupIds?: number[];
    studentProfileIds?: number[];
    lecturerIds?: number[];
    roomIds?: number[];
    statuses?: number[];
    timeGridId?: number | null;
    timeGridIds?: number[];
  }): Promise<ScheduleRangeResponseDto> {
    const dateFrom =
      typeof args.dateFromUtc === "string" ? args.dateFromUtc : toLocalDateTimeString(args.dateFromUtc);
    const dateTo =
      typeof args.dateToUtc === "string" ? args.dateToUtc : toLocalDateTimeString(args.dateToUtc);
    const params = new URLSearchParams();
    params.set("semesterId", String(args.semesterId));
    params.set("dateFromUtc", dateFrom);
    params.set("dateToUtc", dateTo);
    appendIntArray(params, "courseIds", args.courseIds);
    appendIntArray(params, "courseGroupIds", args.courseGroupIds);
    appendIntArray(params, "studentGroupIds", args.studentGroupIds);
    appendIntArray(params, "studentProfileIds", args.studentProfileIds);
    appendIntArray(params, "lecturerIds", args.lecturerIds);
    appendIntArray(params, "roomIds", args.roomIds);
    appendIntArray(params, "statuses", args.statuses);
    appendIntArray(params, "timeGridIds", args.timeGridIds);
    if (args.timeGridId != null) {
      params.set("timeGridId", String(args.timeGridId));
    }

    const response = await apiClient.get<ScheduleRangeResponseDto>(
      `/schedule/range?${params.toString()}`
    );
    return response.data;
  },

  async getCoursesForSemester(args: {
    semesterId: number;
    page?: number;
    pageSize?: number;
    search?: string;
    deliveryModeId?: number;
    onlyMissingHours?: boolean;
    sortKey?: string;
    sortDirection?: string;
  }): Promise<PagedResult<ScheduleCourseListItemDto>> {
    const response = await apiClient.get<PagedResult<ScheduleCourseListItemDto>>("/schedule/courses", {
      params: {
        semesterId: args.semesterId,
        page: args.page ?? 1,
        pageSize: args.pageSize ?? DEFAULT_PAGE_SIZE,
        search: args.search || undefined,
        deliveryModeId: args.deliveryModeId,
        onlyMissingHours: args.onlyMissingHours || undefined,
        sortKey: args.sortKey,
        sortDirection: args.sortDirection,
      },
    });
    return response.data;
  },

  async getCourseGroups(args: {
    semesterId: number;
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PagedResult<ScheduleFilterCourseGroupDto>> {
    const response = await apiClient.get<PagedResult<ScheduleFilterCourseGroupDto>>(
      "/schedule/course-groups",
      {
        params: {
          semesterId: args.semesterId,
          page: args.page ?? 1,
          pageSize: args.pageSize ?? DEFAULT_PAGE_SIZE,
          search: args.search || undefined,
        },
      },
    );
    return response.data;
  },

  async getStudentGroups(args: {
    semesterId: number;
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PagedResult<ScheduleFilterStudentGroupDto>> {
    const response = await apiClient.get<PagedResult<ScheduleFilterStudentGroupDto>>(
      "/schedule/student-groups",
      {
        params: {
          semesterId: args.semesterId,
          page: args.page ?? 1,
          pageSize: args.pageSize ?? DEFAULT_PAGE_SIZE,
          search: args.search || undefined,
        },
      },
    );
    return response.data;
  },

  async getRoomOccupancy(args: {
    semesterId: number;
    dateFromUtc: Date | string;
    dateToUtc: Date | string;
  }): Promise<ScheduleRoomOccupancyDto[]> {
    const dateFrom =
      typeof args.dateFromUtc === "string" ? args.dateFromUtc : toLocalDateTimeString(args.dateFromUtc);
    const dateTo =
      typeof args.dateToUtc === "string" ? args.dateToUtc : toLocalDateTimeString(args.dateToUtc);
    const response = await apiClient.get<ScheduleRoomOccupancyDto[]>("/schedule/room-occupancy", {
      params: {
        semesterId: args.semesterId,
        dateFromUtc: dateFrom,
        dateToUtc: dateTo,
      },
    });
    return response.data;
  },

  async getCourseContext(courseId: number): Promise<ScheduleCourseContextDto> {
    const response = await apiClient.get<ScheduleCourseContextDto>(
      `/schedule/courses/${courseId}/context`,
    );
    return response.data;
  },

  async getRelatedCourseIds(args: {
    semesterId: number;
    courseGroupIds?: number[];
    studentGroupIds?: number[];
    studentProfileIds?: number[];
  }): Promise<number[]> {
    const params = new URLSearchParams();
    params.set("semesterId", String(args.semesterId));
    appendIntArray(params, "courseGroupIds", args.courseGroupIds);
    appendIntArray(params, "studentGroupIds", args.studentGroupIds);
    appendIntArray(params, "studentProfileIds", args.studentProfileIds);

    const response = await apiClient.get<number[]>(`/schedule/related-course-ids?${params.toString()}`);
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

  async evaluateWizardBlockAvailability(
    request: ScheduleWizardBlockAvailabilityRequest
  ): Promise<ScheduleWizardBlockAvailabilityResponseDto> {
    const response = await apiClient.post<ScheduleWizardBlockAvailabilityResponseDto>(
      "/schedule/wizard/block-availability",
      request
    );
    return response.data;
  },

  async save(request: ScheduleSaveRequest): Promise<ScheduleValidationResultDto> {
    const response = await apiClient.post<ScheduleValidationResultDto>("/schedule/save", request);
    return response.data;
  },

  async exportPdf(request: ScheduleExportRequest): Promise<ScheduleExportFile> {
    const response = await apiClient.post<Blob>("/schedule/export/pdf", request, {
      responseType: "blob",
    });
    return {
      blob: response.data,
      fileName: getFileNameFromContentDisposition(
        response.headers["content-disposition"],
        "harmonogram.pdf"
      ),
    };
  },

  async exportICal(request: ScheduleExportRequest): Promise<ScheduleExportFile> {
    const response = await apiClient.post<Blob>("/schedule/export/ical", request, {
      responseType: "blob",
    });
    return {
      blob: response.data,
      fileName: getFileNameFromContentDisposition(
        response.headers["content-disposition"],
        "harmonogram.ics"
      ),
    };
  },
};
