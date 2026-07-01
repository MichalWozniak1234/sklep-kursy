import { describe, expect, it } from "vitest";
import {
  EXPLICIT_EMPTY_INCLUDED_DATES,
  buildCandidateDates,
  fromStoredIncludedDates,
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
