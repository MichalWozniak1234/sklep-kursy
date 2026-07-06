import { describe, expect, it } from "vitest";
import {
  isEmployeeRoleLocked,
  normalizeRolesForAssignment,
  toggleUserRole,
} from "@/features/users/utils/userRoleRules";

describe("userRoleRules", () => {
  it("adds Employee when Kadry is assigned", () => {
    expect(normalizeRolesForAssignment(["Kadry"])).toEqual(["Employee", "Kadry"]);
  });

  it("removes Kadry when Employee is unchecked", () => {
    expect(toggleUserRole(["Employee", "Kadry"], "Employee", false)).toEqual([]);
  });

  it("locks Employee while Kadry is selected", () => {
    expect(isEmployeeRoleLocked(["Kadry", "Employee"])).toBe(true);
  });
});
