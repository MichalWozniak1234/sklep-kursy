import { describe, expect, it } from "vitest";
import { filterValidationForCourse } from "@/features/schedule/utils/scheduleValidationFilter";
import type { ScheduleValidationResultDto } from "@/features/schedule/types/schedule";

describe("filterValidationForCourse", () => {
  const validation: ScheduleValidationResultDto = {
    canSave: true,
    warnings: [
      {
        kind: "RoomCapacity",
        message: "Sala dla spotkania w kursie CRS-0593 (Laboratorium) ma pojemnosc 20.",
        meetingId: 101,
      },
      {
        kind: "PreferredBlock",
        message: "Spotkanie w kursie CRS-0005 (Cwiczenia) ma termin poza blokiem.",
        meetingId: 202,
      },
      {
        kind: "PreferredBlock",
        message: "Spotkanie w kursie CRS-0593 (Wyklad) ma termin poza blokiem.",
        meetingId: null,
      },
      {
        kind: "GeneratorRange",
        message: "Brak zakresu dat semestru.",
        meetingId: null,
      },
    ],
    blockingConflicts: [
      {
        kind: "Room",
        message: "Kolizja sali miedzy spotkaniami: CRS-0593 oraz CRS-0005.",
        meetingIdA: 101,
        meetingIdB: 202,
      },
      {
        kind: "Lecturer",
        message: "Kolizja prowadzacego miedzy spotkaniami: CRS-0005 oraz CRS-0017.",
        meetingIdA: 303,
        meetingIdB: 404,
      },
      {
        kind: "GeneratorNoSlot",
        message: "Nie znaleziono wolnego terminu dla formy Wyklad (135 min).",
        meetingIdA: null,
        meetingIdB: null,
      },
    ],
  };

  it("keeps only warnings and conflicts related to selected course meetings", () => {
    const filtered = filterValidationForCourse(validation, new Set([101]), "CRS-0593");

    expect(filtered.warnings).toEqual([
      validation.warnings[0],
      validation.warnings[2],
      validation.warnings[3],
    ]);
    expect(filtered.blockingConflicts).toEqual([
      validation.blockingConflicts[0],
      validation.blockingConflicts[2],
    ]);
    expect(filtered.canSave).toBe(false);
  });

  it("keeps GeneratorNoSlot conflicts without meeting ids or course code", () => {
    const filtered = filterValidationForCourse(validation, new Set([101]), "CRS-0593");

    expect(filtered.blockingConflicts).toContainEqual(validation.blockingConflicts[2]);
  });

  it("returns empty overlap lists when no course meetings match but keeps generator conflicts", () => {
    const filtered = filterValidationForCourse(validation, new Set([999]), "CRS-9999");

    expect(filtered.warnings).toEqual([validation.warnings[3]]);
    expect(filtered.blockingConflicts).toEqual([validation.blockingConflicts[2]]);
    expect(filtered.canSave).toBe(false);
  });
});
