import type { DashboardMetricVariant, DashboardMetricValue } from "../../types/dashboard";

interface DashboardMetricTileProps {
  title: string;
  metric: DashboardMetricValue | undefined;
  variant: DashboardMetricVariant;
  href?: string;
}

export default function DashboardMetricTile({
  title,
  metric,
  variant,
  href,
}: DashboardMetricTileProps) {
  const content = (
    <>
      <span className="dashboard-metric-title">{title}</span>
      <div className="dashboard-metric-main">
        <strong className="dashboard-metric-value">
          {metric?.isLoading ? "…" : (metric?.value ?? "—")}
        </strong>
        <span className="dashboard-metric-caption">{metric?.caption ?? ""}</span>
      </div>
    </>
  );

  const className = `dashboard-metric-tile dashboard-metric-tile--${variant}`;

  if (href || metric?.href) {
    return (
      <a className={className} href={href ?? metric?.href}>
        {content}
      </a>
    );
  }

  return <article className={className}>{content}</article>;
}
