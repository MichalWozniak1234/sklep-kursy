import { apiClient } from "@/api/axios";
import type { PagedResult } from "@/types/paging";
import type {
  PortalScheduleFilterKind,
  PortalScheduleFilterOption,
  PortalScheduleRangeResponse,
  PortalScheduleScope,
  PortalScheduleSemestersResponse,
  PortalScheduleWeekResponse,
} from "../types/portalSchedule";

export const portalScheduleApi = {
  async getSemesters(): Promise<PortalScheduleSemestersResponse> {
    const response = await apiClient.get<PortalScheduleSemestersResponse>("/schedule/me/semesters");
    return response.data;
  },

  async getFilterOptions(args: {
    semesterId: number;
    kind: PortalScheduleFilterKind;
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PagedResult<PortalScheduleFilterOption>> {
    const response = await apiClient.get<PagedResult<PortalScheduleFilterOption>>(
      "/schedule/me/filter-options",
      {
        params: {
          semesterId: args.semesterId,
          kind: args.kind,
          page: args.page ?? 1,
          pageSize: args.pageSize ?? 40,
          search: args.search || undefined,
        },
      },
    );
    return response.data;
  },

  async getRange(args: {
    semesterId: number;
    scope: PortalScheduleScope;
    lecturerId?: number;
    studentGroupId?: number;
    roomId?: number;
  }): Promise<PortalScheduleRangeResponse> {
    const response = await apiClient.get<PortalScheduleRangeResponse>("/schedule/me/range", {
      params: {
        semesterId: args.semesterId,
        scope: args.scope,
        lecturerId: args.lecturerId,
        studentGroupId: args.studentGroupId,
        roomId: args.roomId,
      },
    });
    return response.data;
  },

  async getMyWeek(weekStartUtc?: string): Promise<PortalScheduleWeekResponse> {
    const response = await apiClient.get<PortalScheduleWeekResponse>("/schedule/me/week", {
      params: weekStartUtc ? { weekStartUtc } : undefined,
    });
    return response.data;
  },
};
