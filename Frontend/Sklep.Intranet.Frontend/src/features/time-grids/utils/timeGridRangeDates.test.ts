import { describe, expect, it } from "vitest";
import {
  EXPLICIT_EMPTY_INCLUDED_DATES,
  buildCandidateDates,
  buildRangeFromSelectedDays,
  collectValidSingleDays,
  fromStoredIncludedDates,
  isDateKeyAllowedForGrid,
  markExplicitEmptyIncludedDates,
  resolveIncludedDates,
  syncIncludedDatesForCandidates,
  toStoredIncludedDates,
} from "./timeGridRangeDates";

const weekdaysOnly = ["1", "2", "3", "4", "5"];
const startDate = "2026-10-05";
const endDate = "2026-10-11";

describe("timeGridRangeDates explicit empty marker", () => {
  it("treats empty array as all candidates", () => {
    const candidates = buildCandidateDates(startDate, endDate, weekdaysOnly);
    expect(resolveIncludedDates([], candidates)).toEqual(candidates);
  });

  it("treats explicit empty marker as zero selected days", () => {
    const candidates = buildCandidateDates(startDate, endDate, weekdaysOnly);
    expect(resolveIncludedDates(markExplicitEmptyIncludedDates(), candidates)).toEqual([]);
  });

  it("round-trips explicit empty marker through storage helpers", () => {
    const raw = markExplicitEmptyIncludedDates();
    const stored = toStoredIncludedDates(raw, [], buildCandidateDates(startDate, endDate, weekdaysOnly));
    expect(stored).toBe(EXPLICIT_EMPTY_INCLUDED_DATES);
    expect(fromStoredIncludedDates(stored)).toEqual(raw);
  });

  it("stores empty string when all candidates are selected", () => {
    const candidates = buildCandidateDates(startDate, endDate, weekdaysOnly);
    expect(toStoredIncludedDates(candidates, candidates, candidates)).toBe("");
  });

  it("preserves explicit empty marker when allowed days change", () => {
    const synced = syncIncludedDatesForCandidates(
      markExplicitEmptyIncludedDates(),
      startDate,
      endDate,
      startDate,
      endDate,
      weekdaysOnly
    );
    expect(synced).toEqual(markExplicitEmptyIncludedDates());
  });
});

describe("timeGridRangeDates single day selection", () => {
  it("builds a single-day range", () => {
    expect(buildRangeFromSelectedDays(["2026-10-05"], weekdaysOnly)).toEqual({
      startDate: "2026-10-05",
      endDate: "2026-10-05",
      includedDates: [],
    });
  });

  it("builds a sparse multi-day range with explicit included dates", () => {
    expect(buildRangeFromSelectedDays(["2026-10-05", "2026-10-07", "2026-10-09"], weekdaysOnly)).toEqual({
      startDate: "2026-10-05",
      endDate: "2026-10-09",
      includedDates: ["2026-10-05", "2026-10-07", "2026-10-09"],
    });
  });

  it("rejects days outside allowed weekdays", () => {
    expect(isDateKeyAllowedForGrid("2026-10-10", weekdaysOnly)).toBe(false);
    expect(buildRangeFromSelectedDays(["2026-10-10"], weekdaysOnly)).toBeNull();
  });

  it("allows weekdays when allowed days include Friday", () => {
    expect(isDateKeyAllowedForGrid("2026-10-02", weekdaysOnly)).toBe(true);
  });

  it("allows any day when allowed days are not configured yet", () => {
    expect(isDateKeyAllowedForGrid("2026-10-02", [])).toBe(true);
  });
});

describe("timeGridRangeDates collectValidSingleDays", () => {
  it("returns sorted unique valid days", () => {
    expect(collectValidSingleDays(["2026-10-07", "2026-10-05"], weekdaysOnly, null)).toEqual({
      validDays: ["2026-10-05", "2026-10-07"],
      error: null,
    });
  });

  it("rejects duplicate rows", () => {
    expect(collectValidSingleDays(["2026-10-05", "2026-10-05"], weekdaysOnly, null)).toEqual({
      validDays: [],
      error: "Lista zawiera powtarzajace sie daty.",
    });
  });

  it("rejects empty rows", () => {
    expect(collectValidSingleDays(["", ""], weekdaysOnly, null)).toEqual({
      validDays: [],
      error: "Dodaj co najmniej jeden dzien.",
    });
  });

  it("rejects days outside semester bounds", () => {
    expect(
      collectValidSingleDays(["2026-10-05"], weekdaysOnly, {
        minDate: "2026-10-06",
        maxDate: "2026-10-11",
      })
    ).toEqual({
      validDays: [],
      error: "Data 05.10.2026 jest poza zakresem semestru.",
    });
  });
});
