const INTRANET_ROLE_ORDER = ["Admin", "Kadry", "BackofficeOperator", "Employee"] as const;

const ROLE_HINTS: Record<string, string> = {
  Admin: "Pełny dostęp do Intranetu",
  Kadry: "Moduł pracowników i funkcje portalu",
  BackofficeOperator: "Sprzedaż i zapisy w Intranecie",
  Employee: "Strefa pracownika w portalu WWW",
  Student: "Strefa studenta w portalu WWW",
  Customer: "Konto zakupowe w portalu WWW",
};

export function getUserRoleHint(role: string): string {
  return ROLE_HINTS[role] ?? "Rola systemowa";
}

export function sortRolesForDisplay(roles: string[]): string[] {
  return [...roles].sort((left, right) => {
    const leftIndex = INTRANET_ROLE_ORDER.indexOf(left as (typeof INTRANET_ROLE_ORDER)[number]);
    const rightIndex = INTRANET_ROLE_ORDER.indexOf(right as (typeof INTRANET_ROLE_ORDER)[number]);

    if (leftIndex === -1 && rightIndex === -1) {
      return left.localeCompare(right);
    }

    if (leftIndex === -1) {
      return 1;
    }

    if (rightIndex === -1) {
      return -1;
    }

    return leftIndex - rightIndex;
  });
}

export function normalizeRolesForAssignment(roles: string[]): string[] {
  const normalized = [...new Set(roles.map((role) => role.trim()).filter(Boolean))];

  if (normalized.includes("Kadry") && !normalized.includes("Employee")) {
    normalized.push("Employee");
  }

  return normalized.sort((left, right) => left.localeCompare(right));
}

export function toggleUserRole(roles: string[], role: string, checked: boolean): string[] {
  let next = checked ? [...roles, role] : roles.filter((item) => item !== role);

  if (!checked && role === "Employee") {
    next = next.filter((item) => item !== "Kadry");
  }

  return normalizeRolesForAssignment(next);
}

export function isEmployeeRoleLocked(roles: string[]): boolean {
  return roles.includes("Kadry");
}
