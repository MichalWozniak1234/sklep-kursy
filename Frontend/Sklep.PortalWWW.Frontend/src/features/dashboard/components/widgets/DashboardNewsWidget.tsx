import DashboardTileShell from "../DashboardTileShell";
import type { DashboardData } from "../../types/dashboard";
import { getNewsHref, isExternalNewsHref } from "@/features/portal-content/utils/newsLinks";

interface DashboardNewsWidgetProps {
  items: DashboardData["news"];
  isLoading?: boolean;
}

export default function DashboardNewsWidget({ items, isLoading = false }: DashboardNewsWidgetProps) {
  if (isLoading) {
    return (
      <DashboardTileShell className="dashboard-tile--news">
        <p>Ładowanie aktualności...</p>
      </DashboardTileShell>
    );
  }

  if (items.length === 0) {
    return (
      <DashboardTileShell className="dashboard-tile--news">
        <p>Brak opublikowanych aktualności.</p>
      </DashboardTileShell>
    );
  }

  const hero = items.find((item) => item.isFeatured) ?? items[0];
  const rest = items.filter((item) => item.id !== hero.id).slice(0, 4);
  const heroHref = getNewsHref(hero);
  const isHeroExternal = isExternalNewsHref(heroHref);

  return (
    <DashboardTileShell className="dashboard-tile--news">
      <div className="dashboard-news">
        <a
          className="dashboard-news-hero"
          href={heroHref}
          rel={isHeroExternal ? "noreferrer" : undefined}
          target={isHeroExternal ? "_blank" : undefined}
        >
          {hero.imageUrl ? (
            <img
              alt=""
              className={`dashboard-news-image is-${hero.imageOrientation ?? "horizontal"}`}
              src={hero.imageUrl}
            />
          ) : (
            <div className="dashboard-news-image dashboard-news-image--placeholder" aria-hidden="true">
              <i className="bi bi-newspaper" />
            </div>
          )}
          <div className="dashboard-news-hero-copy">
            <h3>{hero.title}</h3>
            <p>{hero.summary}</p>
          </div>
        </a>
        <div className="dashboard-news-grid">
          {rest.map((item) => {
            const href = getNewsHref(item);
            const isExternal = isExternalNewsHref(href);

            return (
              <a
                className="dashboard-news-card"
                href={href}
                key={item.id}
                rel={isExternal ? "noreferrer" : undefined}
                target={isExternal ? "_blank" : undefined}
              >
                {item.imageUrl ? (
                  <img
                    alt=""
                    className={`dashboard-news-thumb is-${item.imageOrientation ?? "horizontal"}`}
                    src={item.imageUrl}
                  />
                ) : (
                  <div className="dashboard-news-thumb dashboard-news-thumb--placeholder" aria-hidden="true">
                    <i className="bi bi-newspaper" />
                  </div>
                )}
                <h3>{item.title}</h3>
              </a>
            );
          })}
        </div>
        <a className="dashboard-news-more" href="#news">
          Więcej <i className="bi bi-arrow-right" aria-hidden="true" />
        </a>
      </div>
    </DashboardTileShell>
  );
}
