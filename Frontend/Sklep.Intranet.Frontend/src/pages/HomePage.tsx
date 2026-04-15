interface NavigationItem {
  key: string;
  label: string;
  href: string;
}

interface HomePageProps {
  navigationItems: NavigationItem[];
}

export default function HomePage({ navigationItems }: HomePageProps) {
  return (
    <section className="home-page">
      <div className="home-hero">
        <span className="home-kicker">Panel administracyjny</span>
        {/* <h1>Wybierz modul, ktory chcesz otworzyc</h1> */}
        
      </div>

      <div className="home-grid" aria-label="Glowne moduly panelu">
        {navigationItems.map((item) => (
          <a key={item.key} className="home-card" href={item.href}>
            <span className="home-card-label">{item.label}</span>
            <span className="home-card-copy">Przejdz do modulu</span>
          </a>
        ))}
      </div>
    </section>
  );
}
