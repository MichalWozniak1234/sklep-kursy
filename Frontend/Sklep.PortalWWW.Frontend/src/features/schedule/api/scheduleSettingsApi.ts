import { apiClient } from "@/api/axios";
import { setLessonHourMinutes } from "@/utils/lessonHours";

export interface ScheduleStandardBlockDto {
  index: number;
  startMinutes: number;
  endMinutes: number;
  label: string;
}

export interface ScheduleSettingsDto {
  lessonHourMinutes: number;
  standardBlockMinutes: number;
  standardBlocks: ScheduleStandardBlockDto[];
}

export async function fetchScheduleSettings(): Promise<ScheduleSettingsDto> {
  const response = await apiClient.get<ScheduleSettingsDto>("/schedule/settings");
  return response.data;
}

export async function bootstrapLessonHourMinutes(): Promise<void> {
  try {
    const settings = await fetchScheduleSettings();
    setLessonHourMinutes(settings.lessonHourMinutes);
  } catch {
    // Keep default 45 when settings are unavailable.
  }
}
