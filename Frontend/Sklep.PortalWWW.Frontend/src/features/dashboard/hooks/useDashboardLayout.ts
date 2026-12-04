import { useMemo } from "react";
import type { CurrentUser } from "@/features/auth/types/auth";
import { getDefaultDashboardLayout } from "../constants/defaultLayouts";
import type { DashboardWidgetLayout } from "../types/dashboard";
import { getDashboardRoleKey } from "../utils/dashboardRole";
import { readStoredDashboardLayout } from "../utils/dashboardStorage";

function mergeStoredLayout(
  defaultWidgets: DashboardWidgetLayout[],
  storedWidgets: DashboardWidgetLayout[],
): DashboardWidgetLayout[] {
  const storedById = new Map(storedWidgets.map((widget) => [widget.id, widget]));
  const defaultIds = new Set(defaultWidgets.map((widget) => widget.id));

  const merged = defaultWidgets.map((widget) => storedById.get(widget.id) ?? widget);
  const extraWidgets = storedWidgets.filter((widget) => !defaultIds.has(widget.id));

  return [...merged, ...extraWidgets];
}

export function useDashboardLayout(user: CurrentUser) {
  const roleKey = getDashboardRoleKey(user);

  const layout = useMemo(() => {
    const defaultLayout = getDefaultDashboardLayout(roleKey);
    const storedLayout = readStoredDashboardLayout(roleKey);

    if (!storedLayout) {
      return defaultLayout;
    }

    return {
      ...defaultLayout,
      widgets: mergeStoredLayout(defaultLayout.widgets, storedLayout.widgets),
    };
  }, [roleKey]);

  return {
    roleKey,
    layout,
  };
}
