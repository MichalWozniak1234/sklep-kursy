import DashboardTileShell from "../DashboardTileShell";

interface DashboardEmptyStateWidgetProps {
  title: string;
  message: string;
  icon?: string;
}

export default function DashboardEmptyStateWidget({
  title,
  message,
  icon = "bi-calendar2-week",
}: DashboardEmptyStateWidgetProps) {
  return (
    <DashboardTileShell title={title}>
      <div className="dashboard-empty-state">
        <i className={`bi ${icon}`} aria-hidden="true" />
        <p>{message}</p>
      </div>
    </DashboardTileShell>
  );
}
