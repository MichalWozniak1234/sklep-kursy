export interface PortalZoneBrand {
  line1: string;
  line2: string;
}

export function getPortalZoneBrand(roles: string[] | undefined, portalZone?: string): PortalZoneBrand {
  if (portalZone === "Admin") {
    return { line1: "Strefa", line2: "Administratora" };
  }

  if (portalZone === "Employee") {
    return { line1: "Strefa", line2: "Pracownika" };
  }

  if (portalZone === "Student") {
    return { line1: "Strefa", line2: "Studenta" };
  }

  if (portalZone === "Customer") {
    return { line1: "Strefa", line2: "Klienta" };
  }

  if (!roles?.length) {
    return { line1: "Kursy", line2: "Otwarte" };
  }

  if (roles.includes("Admin")) {
    return { line1: "Strefa", line2: "Administratora" };
  }

  if (roles.includes("Employee")) {
    return { line1: "Strefa", line2: "Pracownika" };
  }

  if (roles.includes("Student") && !roles.includes("Customer")) {
    return { line1: "Strefa", line2: "Studenta" };
  }

  if (roles.includes("Customer")) {
    return { line1: "Strefa", line2: "Klienta" };
  }

  if (roles.includes("Student")) {
    return { line1: "Strefa", line2: "Studenta" };
  }

  return { line1: "Kursy", line2: "Otwarte" };
}
