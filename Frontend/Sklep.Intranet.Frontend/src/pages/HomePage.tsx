import type { ReactNode } from "react";

interface NavigationItem {
  key: string;
  label: ReactNode;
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
        {/* <h1>Wybierz moduł, który chcesz otworzyć</h1> */}
        
      </div>

      <div className="home-grid" aria-label="Główne moduły panelu">
        {navigationItems.map((item) => (
          <a key={item.key} className="home-card" href={item.href}>
            <span className="home-card-label">{item.label}</span>
            <span className="home-card-copy">Przejdź do modułu</span>
          </a>
        ))}
      </div>
    </section>
  );
}
