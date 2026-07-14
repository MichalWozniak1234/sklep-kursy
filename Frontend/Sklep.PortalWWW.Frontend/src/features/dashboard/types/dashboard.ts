export type DashboardWidgetId =
  | "communications"
  | "tasks-pending"
  | "my-courses"
  | "study-plans"
  | "grades"
  | "tests"
  | "shop"
  | "cart"
  | "intranet"
  | "news"
  | "notifications"
  | "upcoming-meetings"
  | "recent-tasks"
  | "new-materials"
  | "shortcuts";

export type DashboardWidgetKind =
  | "metric"
  | "news"
  | "notifications"
  | "list"
  | "empty"
  | "shortcuts";

export type DashboardMetricVariant = "pink" | "navy" | "blue";

export type DashboardRoleKey = "Student" | "Employee" | "Admin" | "Customer" | "Default";

export interface DashboardWidgetLayout {
  id: DashboardWidgetId;
  colStart: number;
  colSpan: number;
  rowStart: number;
  rowSpan: number;
}

export interface DashboardLayoutState {
  version: number;
  widgets: DashboardWidgetLayout[];
}

export interface DashboardWidgetDefinition {
  id: DashboardWidgetId;
  kind: DashboardWidgetKind;
  roles: DashboardRoleKey[];
  metricVariant?: DashboardMetricVariant;
  title?: string;
  href?: string;
  metricCaption?: string;
}

export interface DashboardMetricValue {
  value: number | string;
  caption: string;
  href?: string;
  isLoading?: boolean;
}

export interface DashboardNotificationItem {
  id: string;
  title: string;
  badge: string;
  badgeVariant: "blue" | "cyan" | "pink";
  meta: string;
  href?: string;
}

export interface DashboardTaskListItem {
  id: number;
  dateLabel: string;
  title: string;
  subject: string;
  href: string;
  accentVariant: "blue" | "navy" | "pink";
  badge?: string;
  meta?: string;
}

export interface DashboardShortcutItem {
  href: string;
  icon: string;
  label: string;
  text: string;
}

export interface DashboardData {
  metrics: Partial<Record<DashboardWidgetId, DashboardMetricValue>>;
  recentTasks: DashboardTaskListItem[];
  notifications: DashboardNotificationItem[];
  shortcuts: DashboardShortcutItem[];
  news: Array<{
    id: number;
    title: string;
    summary: string;
    imageUrl: string;
    imageOrientation: "horizontal" | "vertical";
    linkUrl: string;
    isFeatured: boolean;
  }>;
  isLoading: boolean;
  error: string | null;
}
