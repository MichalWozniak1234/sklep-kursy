import type { MouseEvent } from "react";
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
  function handleNotificationClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    const targetHash = getNavigationHash(href);
    if (!targetHash) {
      return;
    }

    event.preventDefault();
    if (window.location.hash === targetHash) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }

    window.location.hash = targetHash;
  }

  return (
    <DashboardTileShell href="#notifications" moreLabel="Więcej →" title={title}>
      {items.length === 0 ? (
        <p className="dashboard-notification-meta">Brak powiadomień.</p>
      ) : (
        <ul className="dashboard-event-list">
          {items.map((item) => {
            const rowClassName = `dashboard-event-row dashboard-event-row--${item.badgeVariant}`;
            const content = (
              <>
                <div className="dashboard-event-head">
                  <strong>{item.title}</strong>
                  <span className={`dashboard-badge dashboard-badge--${item.badgeVariant}`}>
                    {item.badge}
                  </span>
                </div>
                <p className="dashboard-event-meta">{item.meta}</p>
              </>
            );

            return (
              <li className="dashboard-notification-item" key={item.id}>
                {item.href ? (
                  <a
                    className={rowClassName}
                    href={item.href}
                    onClick={(event) => handleNotificationClick(event, item.href!)}
                  >
                    {content}
                  </a>
                ) : (
                  <div className={rowClassName}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </DashboardTileShell>
  );
}

function getNavigationHash(href: string) {
  if (!href) {
    return null;
  }

  if (href.startsWith("#")) {
    return href;
  }

  const hashIndex = href.indexOf("#");
  if (hashIndex >= 0) {
    return href.slice(hashIndex);
  }

  return null;
}
