import DashboardTileShell from "../DashboardTileShell";
import type { DashboardData } from "../../types/dashboard";

interface DashboardNewsWidgetProps {
  items: DashboardData["news"];
  isLoading?: boolean;
}

export default function DashboardNewsWidget({ items, isLoading = false }: DashboardNewsWidgetProps) {
  if (isLoading) {
    return (
      <DashboardTileShell title="Aktualności">
        <p>Ładowanie aktualności...</p>
      </DashboardTileShell>
    );
  }

  if (items.length === 0) {
    return (
      <DashboardTileShell title="Aktualności">
        <p>Brak opublikowanych aktualności.</p>
      </DashboardTileShell>
    );
  }

  const hero = items.find((item) => item.isFeatured) ?? items[0];
  const rest = items.filter((item) => item.id !== hero.id);

  return (
    <DashboardTileShell moreLabel="Więcej" title="Aktualności">
      <div className="dashboard-news">
        <article className="dashboard-news-hero">
          <div className="dashboard-news-hero-overlay">
            <h3>{hero.title}</h3>
            <p>{hero.summary}</p>
          </div>
        </article>
        <div className="dashboard-news-grid">
          {rest.map((item) => (
            <article className="dashboard-news-card" key={item.id}>
              <div className="dashboard-news-thumb" aria-hidden="true" />
              <div className="dashboard-news-card-copy">
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </DashboardTileShell>
  );
}
