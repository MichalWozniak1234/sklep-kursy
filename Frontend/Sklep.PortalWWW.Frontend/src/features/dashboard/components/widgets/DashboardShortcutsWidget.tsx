import type { DashboardShortcutItem } from "../../types/dashboard";
import DashboardTileShell from "../DashboardTileShell";

interface DashboardShortcutsWidgetProps {
  title: string;
  items: DashboardShortcutItem[];
}

export default function DashboardShortcutsWidget({ title, items }: DashboardShortcutsWidgetProps) {
  return (
    <DashboardTileShell title={title}>
      <div className="dashboard-shortcuts">
        {items.map((item) => (
          <a className="dashboard-shortcut-card" href={item.href} key={item.href}>
            <i className={`bi ${item.icon}`} aria-hidden="true" />
            <span>
              <strong>{item.label}</strong>
              <small>{item.text}</small>
            </span>
          </a>
        ))}
      </div>
    </DashboardTileShell>
  );
}
