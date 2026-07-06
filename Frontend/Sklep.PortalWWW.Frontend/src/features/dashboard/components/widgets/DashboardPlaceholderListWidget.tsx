import type { DashboardNotificationItem } from "../../types/dashboard";
import DashboardTileShell from "../DashboardTileShell";

interface DashboardPlaceholderListWidgetProps {
  title: string;
  items: DashboardNotificationItem[];
}

export default function DashboardPlaceholderListWidget({
  title,
  items,
}: DashboardPlaceholderListWidgetProps) {
  return (
    <DashboardTileShell title={title}>
      <ul className="dashboard-notification-list">
        {items.map((item) => (
          <li className="dashboard-notification-item" key={item.id}>
            <div className="dashboard-notification-head">
              <strong>{item.title}</strong>
              <span className={`dashboard-badge dashboard-badge--${item.badgeVariant}`}>
                {item.badge}
              </span>
            </div>
            <p className="dashboard-notification-meta">{item.meta}</p>
          </li>
        ))}
      </ul>
    </DashboardTileShell>
  );
}
