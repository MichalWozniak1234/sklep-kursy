import { describe, expect, it } from "vitest";
import type { WizardBlockAvailabilityState } from "@/features/schedule/types/schedule";
import {
  buildBulkManualEntryDayId,
  type TimeGridWizardDayPlan,
} from "@/features/schedule/utils/scheduleTimeGridWizardPlan";
import { DEFAULT_STANDARD_BLOCKS } from "@/features/schedule/utils/scheduleBlockHours";
import {
  buildWizardEntrySlotKey,
  buildWizardSlotKey,
  hasUnresolvedWizardConflicts,
} from "./scheduleWizardBlockAvailability";

function conflictState(label = "Kolizja sali"): WizardBlockAvailabilityState {
  return {
    available: false,
    blockingReasons: [{ kind: "Room", message: "Sala zajeta" }],
    label,
  };
}

function freeState(): WizardBlockAvailabilityState {
  return {
    available: true,
    blockingReasons: [],
    label: "Wolny",
  };
}

describe("hasUnresolvedWizardConflicts", () => {
  it("returns false when perDay entries have no conflicts", () => {
    const dayPlans: TimeGridWizardDayPlan[] = [
      {
        dateKey: "2026-10-05",
        entries: [{ id: "e1", startMinutes: 480, endMinutes: 615, roomId: 1, lecturerId: 1 }],
      },
    ];
    const availabilityByKey = new Map([
      [buildWizardSlotKey("2026-10-05", 0), freeState()],
    ]);

    expect(
      hasUnresolvedWizardConflicts({
        assignmentMode: "perDay",
        availabilityByKey,
        bulkBlockIndexes: [],
        bulkManualEntryIds: [],
        dayPlans,
        normalizedSelectedDates: ["2026-10-05"],
        standardBlocks: DEFAULT_STANDARD_BLOCKS,
      })
    ).toBe(false);
  });

  it("returns true when perDay standard block entry has conflict", () => {
    const dayPlans: TimeGridWizardDayPlan[] = [
      {
        dateKey: "2026-10-05",
        entries: [{ id: "e1", startMinutes: 480, endMinutes: 615, roomId: 1, lecturerId: 1 }],
      },
    ];
    const availabilityByKey = new Map([
      [buildWizardSlotKey("2026-10-05", 0), conflictState()],
    ]);

    expect(
      hasUnresolvedWizardConflicts({
        assignmentMode: "perDay",
        availabilityByKey,
        bulkBlockIndexes: [],
        bulkManualEntryIds: [],
        dayPlans,
        normalizedSelectedDates: ["2026-10-05"],
        standardBlocks: DEFAULT_STANDARD_BLOCKS,
      })
    ).toBe(true);
  });

  it("returns true when perDay manual entry has conflict", () => {
    const dayPlans: TimeGridWizardDayPlan[] = [
      {
        dateKey: "2026-10-05",
        entries: [{ id: "manual-1", startMinutes: 500, endMinutes: 560, roomId: 1, lecturerId: 1 }],
      },
    ];
    const availabilityByKey = new Map([
      [buildWizardEntrySlotKey("manual-1"), conflictState("Kolizja prowadzacego")],
    ]);

    expect(
      hasUnresolvedWizardConflicts({
        assignmentMode: "perDay",
        availabilityByKey,
        bulkBlockIndexes: [],
        bulkManualEntryIds: [],
        dayPlans,
        normalizedSelectedDates: ["2026-10-05"],
        standardBlocks: DEFAULT_STANDARD_BLOCKS,
      })
    ).toBe(true);
  });

  it("returns true when bulk block has conflict on any selected day", () => {
    const availabilityByKey = new Map([
      [buildWizardSlotKey("2026-10-05", 1), freeState()],
      [buildWizardSlotKey("2026-10-06", 1), conflictState()],
    ]);

    expect(
      hasUnresolvedWizardConflicts({
        assignmentMode: "bulk",
        availabilityByKey,
        bulkBlockIndexes: [1],
        bulkManualEntryIds: [],
        dayPlans: [],
        normalizedSelectedDates: ["2026-10-05", "2026-10-06"],
      })
    ).toBe(true);
  });

  it("returns true when previewed bulk manual entry has conflict", () => {
    const templateId = "bulk-manual-template";
    const availabilityByKey = new Map([
      [buildWizardEntrySlotKey(buildBulkManualEntryDayId(templateId, "2026-10-05")), freeState()],
      [buildWizardEntrySlotKey(buildBulkManualEntryDayId(templateId, "2026-10-06")), conflictState()],
    ]);

    expect(
      hasUnresolvedWizardConflicts({
        assignmentMode: "bulk",
        availabilityByKey,
        bulkBlockIndexes: [],
        bulkManualEntryIds: [templateId],
        dayPlans: [],
        normalizedSelectedDates: ["2026-10-05", "2026-10-06"],
      })
    ).toBe(true);
  });
});
