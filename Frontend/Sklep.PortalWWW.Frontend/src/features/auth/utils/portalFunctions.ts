import type { CurrentUser } from "@/features/auth/types/auth";

export function hasPortalFunction(
  user: CurrentUser | null | undefined,
  functionCode: string
): boolean {
  if (!user?.portalFunctions) {
    return false;
  }

  return user.portalFunctions.some(
    (item) => item.localeCompare(functionCode, undefined, { sensitivity: "accent" }) === 0
  );
}

export function canManagePortalContent(user: CurrentUser | null | undefined): boolean {
  return hasPortalFunction(user, "MARKETING");
}
