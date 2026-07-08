import { env } from '@/config/env';
import { setLessonHourMinutes } from '../utils/lessonHours';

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
  const response = await fetch(`${env.apiBaseUrl}/schedule/settings`);
  if (!response.ok) {
    throw new Error('Failed to load schedule settings');
  }

  return (await response.json()) as ScheduleSettingsDto;
}

export async function bootstrapLessonHourMinutes(): Promise<void> {
  try {
    const settings = await fetchScheduleSettings();
    setLessonHourMinutes(settings.lessonHourMinutes);
  } catch {
    // Keep default 45 when settings are unavailable.
  }
}
