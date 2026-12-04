import type { DashboardWidgetDefinition } from "../types/dashboard";

export const DASHBOARD_WIDGET_DEFINITIONS: DashboardWidgetDefinition[] = [
  {
    id: "communications",
    kind: "metric",
    roles: ["Student", "Employee"],
    metricVariant: "pink",
    title: "Komunikaty",
    href: "#announcements",
    metricCaption: "wszystkie",
  },
  {
    id: "tasks-pending",
    kind: "metric",
    roles: ["Student"],
    metricVariant: "blue",
    title: "Zadania",
    href: "#student-tasks",
    metricCaption: "do oddania",
  },
  {
    id: "my-courses",
    kind: "metric",
    roles: ["Student", "Employee"],
    metricVariant: "navy",
    title: "Moje kursy",
    href: "#my-courses",
    metricCaption: "aktywne",
  },
  {
    id: "study-plans",
    kind: "metric",
    roles: ["Student"],
    metricVariant: "navy",
    title: "Plany studiów",
    href: "#study-plans",
    metricCaption: "przypisane",
  },
  {
    id: "grades",
    kind: "metric",
    roles: ["Student"],
    metricVariant: "blue",
    title: "Oceny",
    href: "#student-grades",
    metricCaption: "semestralne",
  },
  {
    id: "tests",
    kind: "metric",
    roles: ["Student", "Employee"],
    metricVariant: "navy",
    title: "Testy",
    href: "#tests",
    metricCaption: "dostępne",
  },
  {
    id: "shop",
    kind: "metric",
    roles: ["Customer", "Admin", "Default"],
    metricVariant: "blue",
    title: "Sklep",
    href: "#shop",
    metricCaption: "kursów",
  },
  {
    id: "cart",
    kind: "metric",
    roles: ["Customer"],
    metricVariant: "blue",
    title: "Koszyk",
    href: "#cart",
    metricCaption: "pozycji",
  },
  {
    id: "intranet",
    kind: "metric",
    roles: ["Employee", "Admin"],
    metricVariant: "navy",
    title: "Intranet",
    metricCaption: "panel",
  },
  {
    id: "news",
    kind: "news",
    roles: ["Student", "Employee"],
    title: "Aktualności",
  },
  {
    id: "notifications",
    kind: "notifications",
    roles: ["Student", "Employee"],
    title: "Powiadomienia",
  },
  {
    id: "upcoming-meetings",
    kind: "empty",
    roles: ["Student", "Employee"],
    title: "Nadchodzące zajęcia",
  },
  {
    id: "recent-tasks",
    kind: "list",
    roles: ["Student"],
    title: "Nowe zadania",
    href: "#student-tasks",
  },
  {
    id: "new-materials",
    kind: "empty",
    roles: ["Student", "Employee"],
    title: "Nowe materiały",
  },
  {
    id: "shortcuts",
    kind: "shortcuts",
    roles: ["Customer", "Admin", "Default"],
    title: "Skróty",
  },
];

export function getWidgetDefinition(widgetId: string): DashboardWidgetDefinition | undefined {
  return DASHBOARD_WIDGET_DEFINITIONS.find((definition) => definition.id === widgetId);
}

export function getWidgetsForRole(role: string): DashboardWidgetDefinition[] {
  return DASHBOARD_WIDGET_DEFINITIONS.filter((definition) => definition.roles.includes(role as never));
}
