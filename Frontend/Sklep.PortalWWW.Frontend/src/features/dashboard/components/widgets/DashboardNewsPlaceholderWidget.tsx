import DashboardTileShell from "../DashboardTileShell";

const NEWS_ITEMS = [
  {
    id: "hero",
    title: "Summer Camp 2026",
    text: "Zapisz się na letnie warsztaty i spotkania integracyjne.",
    featured: true,
  },
  {
    id: "n1",
    title: "Nowy semestr startuje w październiku",
    text: "Sprawdź plan zajęć i materiały wprowadzające.",
  },
  {
    id: "n2",
    title: "Webinar: planowanie kariery",
    text: "Dołącz do spotkania online już w przyszłym tygodniu.",
  },
  {
    id: "n3",
    title: "Aktualizacja regulaminu",
    text: "Zapoznaj się ze zmianami obowiązującymi od czerwca.",
  },
  {
    id: "n4",
    title: "Biblioteka cyfrowa",
    text: "Nowe zasoby dostępne dla studentów i wykładowców.",
  },
];

export default function DashboardNewsPlaceholderWidget() {
  const [hero, ...rest] = NEWS_ITEMS;

  return (
    <DashboardTileShell moreLabel="Więcej" title="Aktualności">
      <div className="dashboard-news">
        <article className="dashboard-news-hero">
          <div className="dashboard-news-hero-overlay">
            <h3>{hero.title}</h3>
            <p>{hero.text}</p>
          </div>
        </article>
        <div className="dashboard-news-grid">
          {rest.map((item) => (
            <article className="dashboard-news-card" key={item.id}>
              <div className="dashboard-news-thumb" aria-hidden="true" />
              <div className="dashboard-news-card-copy">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </DashboardTileShell>
  );
}
