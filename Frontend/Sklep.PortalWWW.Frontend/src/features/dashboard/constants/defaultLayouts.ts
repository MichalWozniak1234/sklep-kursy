import type { DashboardLayoutState, DashboardRoleKey, DashboardWidgetLayout } from "../types/dashboard";
import { DASHBOARD_SPAN } from "./gridSizes";

export const DASHBOARD_LAYOUT_VERSION = 4;

const { small, medium, large, full } = DASHBOARD_SPAN;

const STUDENT_LAYOUT: DashboardWidgetLayout[] = [
  { id: "communications", colStart: 1, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "tasks-pending", colStart: 2, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "my-courses", colStart: 3, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "study-plans", colStart: 4, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "grades", colStart: 5, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "tests", colStart: 6, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "news", colStart: 1, colSpan: large, rowStart: 2, rowSpan: 2 },
  { id: "notifications", colStart: 4, colSpan: large, rowStart: 2, rowSpan: 2 },
  { id: "upcoming-meetings", colStart: 1, colSpan: medium, rowStart: 4, rowSpan: 1 },
  { id: "recent-tasks", colStart: 3, colSpan: medium, rowStart: 4, rowSpan: 1 },
  { id: "new-materials", colStart: 5, colSpan: medium, rowStart: 4, rowSpan: 1 },
];

const EMPLOYEE_LAYOUT: DashboardWidgetLayout[] = [
  { id: "communications", colStart: 1, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "my-courses", colStart: 2, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "tests", colStart: 3, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "intranet", colStart: 4, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "news", colStart: 1, colSpan: large, rowStart: 2, rowSpan: 2 },
  { id: "notifications", colStart: 4, colSpan: large, rowStart: 2, rowSpan: 2 },
  { id: "upcoming-meetings", colStart: 1, colSpan: medium, rowStart: 4, rowSpan: 1 },
  { id: "new-materials", colStart: 3, colSpan: medium, rowStart: 4, rowSpan: 1 },
];

const CUSTOMER_LAYOUT: DashboardWidgetLayout[] = [
  { id: "shop", colStart: 1, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "cart", colStart: 2, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "shortcuts", colStart: 1, colSpan: full, rowStart: 2, rowSpan: 1 },
];

const ADMIN_LAYOUT: DashboardWidgetLayout[] = [
  { id: "shop", colStart: 1, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "intranet", colStart: 2, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "shortcuts", colStart: 1, colSpan: full, rowStart: 2, rowSpan: 1 },
];

const DEFAULT_LAYOUT: DashboardWidgetLayout[] = [
  { id: "shop", colStart: 1, colSpan: small, rowStart: 1, rowSpan: 1 },
  { id: "shortcuts", colStart: 1, colSpan: full, rowStart: 2, rowSpan: 1 },
];

const DEFAULT_LAYOUTS: Record<DashboardRoleKey, DashboardWidgetLayout[]> = {
  Student: STUDENT_LAYOUT,
  Employee: EMPLOYEE_LAYOUT,
  Customer: CUSTOMER_LAYOUT,
  Admin: ADMIN_LAYOUT,
  Default: DEFAULT_LAYOUT,
};

export function getDefaultDashboardLayout(role: DashboardRoleKey): DashboardLayoutState {
  return {
    version: DASHBOARD_LAYOUT_VERSION,
    widgets: DEFAULT_LAYOUTS[role],
  };
}
