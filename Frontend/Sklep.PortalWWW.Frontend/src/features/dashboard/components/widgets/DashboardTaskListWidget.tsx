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
    <DashboardTileShell href={href} title={title}>
      {isLoading ? (
        <p className="dashboard-placeholder-text">Ładowanie...</p>
      ) : items.length === 0 ? (
        <p className="dashboard-placeholder-text">Brak nowych zadań.</p>
      ) : (
        <ul className="dashboard-list">
          {items.map((item) => (
            <li key={item.id}>
              <a
                className={`dashboard-list-row dashboard-list-row--${item.accentVariant}`}
                href={item.href}
              >
                <span className="dashboard-list-date">{item.dateLabel}</span>
                <span className="dashboard-list-content">
                  <strong>{item.title}</strong>
                  <small>{item.subject}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </DashboardTileShell>
  );
}
