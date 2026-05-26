import type { CurrentUser } from "@/features/auth/types/auth";

export function canManageBuyerProfile(user: CurrentUser): boolean {
  return user.roles.includes("Customer");
}

export function requiresBuyerProfile(user: CurrentUser): boolean {
  return canManageBuyerProfile(user) && !user.hasBuyerProfile;
}

export function hasCompleteBuyerContext(user: CurrentUser): boolean {
  return user.hasStudentProfile || user.hasBuyerProfile;
}

export function canViewEnrolledCourses(user: CurrentUser): boolean {
  return user.roles.includes("Student") && !user.roles.includes("Customer");
}
