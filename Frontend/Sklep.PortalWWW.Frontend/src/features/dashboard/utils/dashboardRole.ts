import type { CurrentUser } from "@/features/auth/types/auth";
import type { DashboardRoleKey } from "../types/dashboard";

export function getDashboardRoleKey(user: CurrentUser): DashboardRoleKey {
  if (user.roles.includes("Student")) {
    return "Student";
  }

  if (user.roles.includes("Employee")) {
    return "Employee";
  }

  if (user.roles.includes("Admin")) {
    return "Admin";
  }

  if (user.roles.includes("Customer")) {
    return "Customer";
  }

  return "Default";
}

export function hasRole(user: CurrentUser, role: string): boolean {
  return user.roles.includes(role);
}
