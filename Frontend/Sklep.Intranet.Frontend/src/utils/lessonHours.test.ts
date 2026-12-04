import { describe, expect, it } from "vitest";
import {
  clockMinutesToLessonHoursRounded,
  durationMinutesToLessonHours,
  formatLessonHours,
  formatPlanLessonHours,
  lessonHoursToDurationMinutes,
  planLessonHoursToStorageMinutes,
  planStorageMinutesToRequiredMeetingMinutes,
  LESSON_HOUR_MINUTES,
} from "@/utils/lessonHours";

describe("lessonHours", () => {
  it("uses 45 minutes per lesson hour", () => {
    expect(LESSON_HOUR_MINUTES).toBe(45);
  });

  it("converts lesson hours to duration minutes", () => {
    expect(lessonHoursToDurationMinutes(30)).toBe(1350);
    expect(lessonHoursToDurationMinutes(3)).toBe(135);
  });

  it("converts duration minutes to lesson hours", () => {
    expect(durationMinutesToLessonHours(135)).toBe(3);
    expect(durationMinutesToLessonHours(1350)).toBe(30);
  });

  it("formats lesson hours as whole didactic units", () => {
    expect(formatLessonHours(1350)).toBe("30");
    expect(formatLessonHours(135)).toBe("3");
    expect(formatLessonHours(518)).toBe("12");
  });

  it("rounds clock minutes to lesson hours", () => {
    expect(clockMinutesToLessonHoursRounded(135)).toBe(3);
    expect(clockMinutesToLessonHoursRounded(1215)).toBe(27);
  });

  it("keeps plan lesson hours independent from schedule parameter", () => {
    expect(formatPlanLessonHours(450)).toBe("10");
    expect(formatPlanLessonHours(450)).toBe("10");
    expect(planLessonHoursToStorageMinutes(10)).toBe(450);
    expect(planStorageMinutesToRequiredMeetingMinutes(450, 30)).toBe(300);
    expect(planStorageMinutesToRequiredMeetingMinutes(450, 45)).toBe(450);
  });
});
