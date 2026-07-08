export const DEFAULT_LESSON_HOUR_MINUTES = 45;

let configuredLessonHourMinutes = DEFAULT_LESSON_HOUR_MINUTES;

/** @deprecated Użyj getLessonHourMinutes(). */
export const LESSON_HOUR_MINUTES = DEFAULT_LESSON_HOUR_MINUTES;

export function setLessonHourMinutes(minutes: number): void {
  if (Number.isFinite(minutes) && minutes >= 15 && minutes <= 120) {
    configuredLessonHourMinutes = minutes;
  }
}

export function getLessonHourMinutes(): number {
  return configuredLessonHourMinutes;
}

export function lessonHoursToDurationMinutes(
  lessonHours: number,
  lessonHourMinutes = configuredLessonHourMinutes
): number {
  return Math.round(lessonHours * lessonHourMinutes);
}

export function durationMinutesToLessonHours(
  durationMinutes: number,
  lessonHourMinutes = configuredLessonHourMinutes
): number {
  return durationMinutes / lessonHourMinutes;
}

export function formatLessonHours(
  durationMinutes: number,
  lessonHourMinutes = configuredLessonHourMinutes
): string {
  return clockMinutesToLessonHoursRounded(durationMinutes, lessonHourMinutes).toString();
}

export function clockMinutesToLessonHoursRounded(
  clockMinutes: number,
  lessonHourMinutes = configuredLessonHourMinutes
): number {
  return Math.round(clockMinutes / lessonHourMinutes);
}

/** Plan przedmiotu/kursu: liczba godzin dydaktycznych niezależna od parametru harmonogramu. */
export function planLessonHoursToStorageMinutes(lessonHours: number): number {
  return Math.round(lessonHours * DEFAULT_LESSON_HOUR_MINUTES);
}

export function storageMinutesToPlanLessonHoursRounded(planDurationMinutes: number): number {
  return Math.round(planDurationMinutes / DEFAULT_LESSON_HOUR_MINUTES);
}

export function formatPlanLessonHours(planDurationMinutes: number): string {
  return storageMinutesToPlanLessonHoursRounded(planDurationMinutes).toString();
}

/** Ile minut zegarowych spotkań trzeba ułożyć, by zrealizować plan przy danym parametrze. */
export function planStorageMinutesToRequiredMeetingMinutes(
  planDurationMinutes: number,
  scheduleLessonHourMinutes: number
): number {
  const planHours = storageMinutesToPlanLessonHoursRounded(planDurationMinutes);
  return Math.round(planHours * scheduleLessonHourMinutes);
}
