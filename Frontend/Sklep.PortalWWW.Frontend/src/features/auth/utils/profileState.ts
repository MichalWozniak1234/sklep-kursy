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

export function isPortalStudentAccount(user: CurrentUser): boolean {
  return (
    user.portalZone === "Student" ||
    user.roles.includes("Student") ||
    (user.hasStudentProfile && !user.hasLinkedPortalStudentAccount)
  );
}

export function canViewEnrolledCourses(user: CurrentUser): boolean {
  return isPortalStudentAccount(user);
}

export function canViewEmployeeCourses(user: CurrentUser): boolean {
  return user.portalZone === "Employee" || user.roles.includes("Employee");
}

export function canViewMyCourses(user: CurrentUser): boolean {
  return canViewEnrolledCourses(user) || canViewEmployeeCourses(user);
}
