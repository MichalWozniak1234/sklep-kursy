import { describe, expect, it } from "vitest";
import type { ScheduleDraftRow } from "@/features/schedule/types/schedule";
import {
  canAddWizardBlock,
  canAddWizardMeetingMinutes,
  computeDeliveryHoursProgress,
  findStandardBlockIndexForEntry,
  getRemainingDeliveryMinutes,
  isWizardHoursOverplanned,
  resolveBlockEntryMinutes,
  sumDayPlansPlannedMinutes,
  sumDraftRowPlannedMinutes,
} from "./scheduleTimeGridWizardPlan";
import { DEFAULT_STANDARD_BLOCKS } from "@/features/schedule/utils/scheduleBlockHours";
import { STATUS_CANCELLED, STATUS_SCHEDULED } from "@/features/schedule/utils/scheduleSaveMapper";

const baseRow: ScheduleDraftRow = {
  key: "row-1",
  serverId: null,
  courseId: 10,
  courseCode: "K1",
  courseTitle: "Kurs",
  courseDeliveryId: 20,
  courseDeliveryFormName: "Wyklad",
  roomId: 1,
  roomName: "Sala",
  lecturerId: 1,
  lecturerFullName: "Jan",
  deliveryModeId: 1,
  deliveryModeName: "Stacjonarnie",
  timeGridId: 1,
  timeGridName: "Siatka",
  startAt: "2026-10-05T08:00:00",
  endAt: "2026-10-05T10:00:00",
  status: STATUS_SCHEDULED,
  cancellationReason: "",
  changeReason: "",
  rescheduledFromMeetingId: null,
  topic: "",
  notes: "",
};

const SCHEDULE_LESSON_HOUR_MINUTES = 45;

describe("scheduleTimeGridWizardPlan hours progress", () => {
  it("sums draft row minutes for selected delivery", () => {
    expect(sumDraftRowPlannedMinutes([baseRow], 10, 20)).toBe(120);
    expect(sumDraftRowPlannedMinutes([baseRow], 10, 99)).toBe(0);
  });

  it("sums wizard day plan minutes", () => {
    expect(
      sumDayPlansPlannedMinutes([
        {
          dateKey: "2026-10-05",
          entries: [{ id: "1", startMinutes: 480, endMinutes: 615, roomId: 1, lecturerId: 1 }],
        },
      ])
    ).toBe(135);
  });

  it("ignores cancelled meetings when summing planned minutes", () => {
    expect(
      sumDraftRowPlannedMinutes(
        [{ ...baseRow, status: STATUS_CANCELLED }],
        10,
        20
      )
    ).toBe(0);
    expect(
      sumDraftRowPlannedMinutes(
        [{ ...baseRow, status: STATUS_SCHEDULED }],
        10,
        20
      )
    ).toBe(120);
  });

  it("computes planned and remaining lesson hours", () => {
    expect(
      computeDeliveryHoursProgress(1350, 120, 135, SCHEDULE_LESSON_HOUR_MINUTES)
    ).toEqual({
      balanceMinutes: 1095,
      totalHours: 30,
      plannedHours: 6,
      plannedMinutes: 255,
      remainingHours: 24,
      remainingMinutes: 1095,
      requiredMeetingMinutes: 1350,
    });
  });

  it("keeps remaining hours consistent with displayed planned and total hours", () => {
    expect(
      computeDeliveryHoursProgress(675, 135, 405, SCHEDULE_LESSON_HOUR_MINUTES)
    ).toEqual({
      balanceMinutes: 135,
      totalHours: 15,
      plannedHours: 12,
      plannedMinutes: 540,
      remainingHours: 3,
      remainingMinutes: 135,
      requiredMeetingMinutes: 675,
    });
  });

  it("keeps plan lesson hours fixed when schedule parameter changes", () => {
    expect(computeDeliveryHoursProgress(540, 0, 0, 30)).toEqual({
      balanceMinutes: 360,
      totalHours: 12,
      plannedHours: 0,
      plannedMinutes: 0,
      remainingHours: 12,
      remainingMinutes: 360,
      requiredMeetingMinutes: 360,
    });
  });

  it("keeps completion status exact around a two lesson hour boundary", () => {
    expect(computeDeliveryHoursProgress(90, 0, 75, SCHEDULE_LESSON_HOUR_MINUTES)).toMatchObject({
      balanceMinutes: 15,
      plannedHours: 2,
      plannedMinutes: 75,
      remainingMinutes: 15,
      requiredMeetingMinutes: 90,
      totalHours: 2,
    });
    expect(computeDeliveryHoursProgress(90, 0, 90, SCHEDULE_LESSON_HOUR_MINUTES)).toMatchObject({
      balanceMinutes: 0,
      plannedHours: 2,
      plannedMinutes: 90,
      remainingMinutes: 0,
      requiredMeetingMinutes: 90,
      totalHours: 2,
    });
    expect(computeDeliveryHoursProgress(90, 0, 105, SCHEDULE_LESSON_HOUR_MINUTES)).toMatchObject({
      balanceMinutes: -15,
      plannedHours: 2,
      plannedMinutes: 105,
      remainingMinutes: 0,
      requiredMeetingMinutes: 90,
      totalHours: 2,
    });
  });

  it("returns null when delivery has no target duration", () => {
    expect(computeDeliveryHoursProgress(0, 120, 0, SCHEDULE_LESSON_HOUR_MINUTES)).toBeNull();
  });
});

describe("findStandardBlockIndexForEntry", () => {
  it("matches entry that starts on a standard block", () => {
    expect(
      findStandardBlockIndexForEntry(
        { id: "1", startMinutes: 630, endMinutes: 765, roomId: 1, lecturerId: 1 },
        DEFAULT_STANDARD_BLOCKS
      )
    ).toBe(1);
  });

  it("returns null when entry does not match any block", () => {
    expect(
      findStandardBlockIndexForEntry(
        { id: "1", startMinutes: 500, endMinutes: 560, roomId: 1, lecturerId: 1 },
        DEFAULT_STANDARD_BLOCKS
      )
    ).toBeNull();
  });
});

describe("wizard hours guards", () => {
  it("detects overplanned hours", () => {
    expect(isWizardHoursOverplanned(675, 0, 700, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(true);
    expect(isWizardHoursOverplanned(675, 0, 675, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(false);
  });

  it("flags any minute over the exact required duration as overplanned", () => {
    expect(isWizardHoursOverplanned(675, 0, 676, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(true);
    expect(isWizardHoursOverplanned(675, 135, 540, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(false);
    expect(isWizardHoursOverplanned(90, 0, 75, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(false);
    expect(isWizardHoursOverplanned(90, 0, 90, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(false);
    expect(isWizardHoursOverplanned(90, 0, 105, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(true);
  });

  it("allows adding a block that exactly fills remaining minutes", () => {
    const block = DEFAULT_STANDARD_BLOCKS[0]!;
    expect(getRemainingDeliveryMinutes(675, 135, 405, SCHEDULE_LESSON_HOUR_MINUTES)).toBe(135);
    expect(
      canAddWizardBlock(675, 135, 405, block, SCHEDULE_LESSON_HOUR_MINUTES)
    ).toBe(true);
    expect(resolveBlockEntryMinutes(block, 135)).toBe(135);
  });

  it("blocks adding meetings beyond delivery duration", () => {
    expect(
      canAddWizardMeetingMinutes(675, 600, 0, 135, SCHEDULE_LESSON_HOUR_MINUTES)
    ).toBe(false);
    expect(
      canAddWizardMeetingMinutes(675, 540, 0, 135, SCHEDULE_LESSON_HOUR_MINUTES)
    ).toBe(true);
  });
});
