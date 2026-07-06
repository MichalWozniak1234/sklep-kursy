/** Siatka 6-kolumnowa: mały = 1/6, średni = 2/6, duży = 3/6 */
export const DASHBOARD_GRID_COLUMNS = 6;

export const DASHBOARD_SPAN = {
  small: 1,
  medium: 2,
  large: 3,
  full: 6,
} as const;

export type DashboardWidgetSize = "small" | "medium" | "large" | "full";

export function getWidgetSizeFromSpan(colSpan: number): DashboardWidgetSize {
  if (colSpan >= DASHBOARD_SPAN.full) {
    return "full";
  }

  if (colSpan >= DASHBOARD_SPAN.large) {
    return "large";
  }

  if (colSpan >= DASHBOARD_SPAN.medium) {
    return "medium";
  }

  return "small";
}
