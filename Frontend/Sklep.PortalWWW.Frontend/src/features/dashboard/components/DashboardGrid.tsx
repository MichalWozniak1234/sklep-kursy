import type { CSSProperties, ReactNode } from "react";
import { getWidgetSizeFromSpan } from "../constants/gridSizes";
import type { DashboardWidgetLayout } from "../types/dashboard";

interface DashboardGridProps {
  widgets: DashboardWidgetLayout[];
  renderWidget: (widgetId: DashboardWidgetLayout["id"]) => ReactNode;
}

export default function DashboardGrid({ widgets, renderWidget }: DashboardGridProps) {
  return (
    <div className="dashboard-grid" aria-label="Pulpit użytkownika">
      {widgets.map((widget) => {
        const size = getWidgetSizeFromSpan(widget.colSpan);
        const style = {
          "--widget-col-start": widget.colStart,
          "--widget-col-span": widget.colSpan,
          "--widget-row-start": widget.rowStart,
          "--widget-row-span": widget.rowSpan,
        } as CSSProperties;

        return (
          <div
            className={`dashboard-grid-item dashboard-grid-item--${size}`}
            data-col-span={widget.colSpan}
            data-row-span={widget.rowSpan}
            data-widget-id={widget.id}
            key={widget.id}
            style={style}
          >
            {renderWidget(widget.id)}
          </div>
        );
      })}
    </div>
  );
}
