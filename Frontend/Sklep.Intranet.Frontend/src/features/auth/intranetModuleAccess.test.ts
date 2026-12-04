import { describe, expect, it } from "vitest";
import {
  canAssignPortalFunctions,
  canEditWorkerHrData,
  getAccessibleModuleKeysForRoles,
} from "@/features/auth/intranetModuleAccess";

describe("intranetModuleAccess", () => {
  it("grants Kadry access only to workers module", () => {
    expect(getAccessibleModuleKeysForRoles(["Kadry"])).toEqual(["workers"]);
  });

  it("allows Kadry to assign portal functions but not edit HR data", () => {
    expect(canAssignPortalFunctions(["Kadry"])).toBe(true);
    expect(canEditWorkerHrData(["Kadry"])).toBe(false);
  });

  it("grants Admin access to syllabus template", () => {
    expect(getAccessibleModuleKeysForRoles(["Admin"])).toContain("syllabus-template");
  });
});
