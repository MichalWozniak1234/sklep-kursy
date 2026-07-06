import type { ReactNode } from "react";

interface DashboardTileShellProps {
  title?: string;
  href?: string;
  moreLabel?: string;
  className?: string;
  isDraggable?: boolean;
  children: ReactNode;
}

export default function DashboardTileShell({
  title,
  href,
  moreLabel = "Więcej",
  className = "",
  isDraggable = false,
  children,
}: DashboardTileShellProps) {
  return (
    <section
      className={`dashboard-tile dashboard-tile--draggable-ready${isDraggable ? " dashboard-tile--draggable" : ""}${className ? ` ${className}` : ""}`}
    >
      {(title || href) && (
        <header className="dashboard-tile-header">
          {title ? <h2 className="dashboard-tile-title">{title}</h2> : <span />}
          {href ? (
            <a className="dashboard-tile-more" href={href}>
              {moreLabel}
            </a>
          ) : null}
        </header>
      )}
      <div className="dashboard-tile-body">{children}</div>
    </section>
  );
}
