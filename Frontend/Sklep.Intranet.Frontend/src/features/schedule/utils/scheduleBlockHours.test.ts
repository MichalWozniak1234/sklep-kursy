import { describe, expect, it } from "vitest";
import {
  adjustTimeInputMinutes,
  clampTimeInputMinutes,
  TIME_INPUT_MAX_MINUTES,
  TIME_INPUT_MIN_MINUTES,
  TIME_INPUT_STEP_MINUTES,
} from "./scheduleBlockHours";

describe("scheduleBlockHours time stepper", () => {
  it("uses 15 minute steps", () => {
    expect(TIME_INPUT_STEP_MINUTES).toBe(15);
  });

  it("adds and subtracts 15 minutes", () => {
    expect(adjustTimeInputMinutes(630, 1)).toBe(645);
    expect(adjustTimeInputMinutes(645, -1)).toBe(630);
  });

  it("clamps at day boundaries", () => {
    expect(TIME_INPUT_MIN_MINUTES).toBe(0);
    expect(TIME_INPUT_MAX_MINUTES).toBe(1425);
    expect(adjustTimeInputMinutes(0, -1)).toBe(0);
    expect(adjustTimeInputMinutes(1425, 1)).toBe(1425);
  });

  it("clamps to optional min and max", () => {
    expect(clampTimeInputMinutes(600, 630)).toBe(630);
    expect(clampTimeInputMinutes(700, undefined, 690)).toBe(690);
  });
});
