import type { CurrentUser } from "@/features/auth/types/auth";
import { hasIntranetAccess } from "@/features/auth/utils/backofficeAccess";
import { getWidgetDefinition } from "../constants/widgetDefinitions";
import { useDashboardData } from "../hooks/useDashboardData";
import { useDashboardLayout } from "../hooks/useDashboardLayout";
import type { DashboardWidgetId } from "../types/dashboard";
import DashboardGrid from "./DashboardGrid";
import DashboardMetricTile from "./widgets/DashboardMetricTile";
import DashboardNewsWidget from "./widgets/DashboardNewsWidget";
import DashboardEmptyStateWidget from "./widgets/DashboardEmptyStateWidget";
import DashboardPlaceholderListWidget from "./widgets/DashboardPlaceholderListWidget";
import DashboardShortcutsWidget from "./widgets/DashboardShortcutsWidget";
import DashboardTaskListWidget from "./widgets/DashboardTaskListWidget";

interface DashboardPageProps {
  user: CurrentUser;
  cartCount: number;
  courseCount: number;
}

export default function DashboardPage({ user, cartCount, courseCount }: DashboardPageProps) {
  const { layout } = useDashboardLayout(user);
  const data = useDashboardData({ user, cartCount, courseCount });

  const visibleWidgets = layout.widgets.filter((widget) => {
    if (widget.id === "intranet") {
      return hasIntranetAccess(user);
    }

    return Boolean(getWidgetDefinition(widget.id));
  });

  function renderWidget(widgetId: DashboardWidgetId) {
    const definition = getWidgetDefinition(widgetId);
    if (!definition) {
      return null;
    }

    switch (definition.kind) {
      case "metric": {
        const metric = data.metrics[widgetId];
        return (
          <DashboardMetricTile
            href={metric?.href ?? definition.href}
            metric={
              metric
                ? { ...metric, isLoading: Boolean(metric.isLoading) }
                : {
                    value: "—",
                    caption: definition.metricCaption ?? "",
                    isLoading: data.isLoading,
                  }
            }
            title={definition.title ?? widgetId}
            variant={definition.metricVariant ?? "navy"}
          />
        );
      }

      case "news":
        return (
          <DashboardNewsWidget
            isLoading={data.isLoading && data.news.length === 0}
            items={data.news}
          />
        );

      case "notifications":
        return (
          <DashboardPlaceholderListWidget items={data.notifications} title={definition.title ?? "Powiadomienia"} />
        );

      case "list":
        return (
          <DashboardTaskListWidget
            href={definition.href}
            isLoading={data.isLoading && data.recentTasks.length === 0}
            items={data.recentTasks}
            title={definition.title ?? "Lista"}
          />
        );

      case "empty":
        if (widgetId === "upcoming-meetings") {
          return (
            <DashboardEmptyStateWidget
              icon="bi-calendar2-week"
              message="Brak nadchodzących zajęć w tym widoku."
              title={definition.title ?? "Nadchodzące zajęcia"}
            />
          );
        }

        return (
          <DashboardEmptyStateWidget
            icon="bi-folder2-open"
            message="Brak nowych materiałów do wyświetlenia."
            title={definition.title ?? "Nowe materiały"}
          />
        );

      case "shortcuts":
        return <DashboardShortcutsWidget items={data.shortcuts} title={definition.title ?? "Skróty"} />;

      default:
        return null;
    }
  }

  return (
    <div className="page-layout dashboard-page">
      {data.error ? (
        <div className="dashboard-error-banner" role="alert">
          {data.error}
        </div>
      ) : null}
      <DashboardGrid renderWidget={renderWidget} widgets={visibleWidgets} />
    </div>
  );
}
