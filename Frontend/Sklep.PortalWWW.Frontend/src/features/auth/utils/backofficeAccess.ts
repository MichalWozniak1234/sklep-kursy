import type { CurrentUser } from "@/features/auth/types/auth";

export function hasIntranetAccess(user: CurrentUser | null | undefined): boolean {
  if (!user) {
    return false;
  }

  return user.roles.includes("Admin") || user.roles.includes("BackofficeOperator") || user.roles.includes("Kadry");
}
