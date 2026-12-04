import type { DashboardTaskListItem } from "../../types/dashboard";
import DashboardTileShell from "../DashboardTileShell";

interface DashboardTaskListWidgetProps {
  title: string;
  href?: string;
  items: DashboardTaskListItem[];
  isLoading?: boolean;
}

export default function DashboardTaskListWidget({
  title,
  href,
  items,
  isLoading,
}: DashboardTaskListWidgetProps) {
  return (
    <DashboardTileShell href={href} moreLabel="Więcej →" title={title}>
      {isLoading ? (
        <p className="dashboard-placeholder-text">Ładowanie...</p>
      ) : items.length === 0 ? (
        <p className="dashboard-placeholder-text">Brak nowych zadań.</p>
      ) : (
        <ul className="dashboard-event-list">
          {items.map((item) => (
            <li key={item.id}>
              <a
                className={`dashboard-event-row dashboard-event-row--${item.accentVariant}`}
                href={item.href}
              >
                <span className="dashboard-event-head">
                  <strong>{item.title}</strong>
                  {item.badge ? (
                    <span className="dashboard-badge dashboard-badge--blue">{item.badge}</span>
                  ) : null}
                </span>
                <span className="dashboard-event-meta">
                  {item.meta || `${item.subject} · ${item.dateLabel}`}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </DashboardTileShell>
  );
}
