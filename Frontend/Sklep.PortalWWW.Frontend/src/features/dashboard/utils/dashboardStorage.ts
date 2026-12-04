import type { DashboardLayoutState, DashboardRoleKey } from "../types/dashboard";
import { DASHBOARD_LAYOUT_VERSION } from "../constants/defaultLayouts";

const STORAGE_PREFIX = "portal-dashboard-layout:v1";

function getStorageKey(role: DashboardRoleKey): string {
  return `${STORAGE_PREFIX}:${role}`;
}

export function readStoredDashboardLayout(role: DashboardRoleKey): DashboardLayoutState | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(role));
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as DashboardLayoutState;
    if (parsed.version !== DASHBOARD_LAYOUT_VERSION || !Array.isArray(parsed.widgets)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function writeStoredDashboardLayout(role: DashboardRoleKey, layout: DashboardLayoutState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(getStorageKey(role), JSON.stringify(layout));
}
