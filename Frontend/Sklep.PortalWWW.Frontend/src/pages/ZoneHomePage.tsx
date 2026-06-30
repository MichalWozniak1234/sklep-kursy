import type { CurrentUser } from "@/features/auth/types/auth";
import { hasIntranetAccess } from "@/features/auth/utils/backofficeAccess";
import { getPortalZoneBrand } from "@/features/auth/utils/portalZone";

const INTRANET_URL = import.meta.env.VITE_INTRANET_URL ?? "http://localhost:8081";

interface ZoneHomePageProps {
  user: CurrentUser;
}

interface ZoneAction {
  href: string;
  icon: string;
  label: string;
  text: string;
}

function hasRole(user: CurrentUser, role: string): boolean {
  return user.roles.includes(role);
}

function buildActions(user: CurrentUser): ZoneAction[] {
  if (hasRole(user, "Student")) {
    return [
      {
        href: "#my-courses",
        icon: "bi-collection-play",
        label: "Moje kursy",
        text: "Przejdź do kursów przypisanych do Twojego konta studenta.",
      },
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Przeglądaj katalog i dokup kolejne kursy.",
      },
      {
        href: "#student-profile",
        icon: "bi-mortarboard",
        label: "Profil studenta",
        text: "Sprawdź konto studenckie i dane dostępu.",
      },
    ];
  }

  if (hasRole(user, "Employee")) {
    const actions: ZoneAction[] = [
      {
        href: "#my-courses",
        icon: "bi-collection-play",
        label: "Moje kursy",
        text: "Przejdź do kursów, które prowadzisz.",
      },
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Podejrzyj publiczny katalog kursów widoczny dla klientów.",
      },
    ];

    if (hasIntranetAccess(user)) {
      actions.push({
        href: INTRANET_URL,
        icon: "bi-window-sidebar",
        label: "Panel pracownika",
        text: "Otwórz intranet do obsługi administracji, sprzedaży i harmonogramu.",
      });
    }

    return actions;
  }

  if (hasRole(user, "Admin")) {
    const actions: ZoneAction[] = [
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Podejrzyj publiczny katalog kursów widoczny dla klientów.",
      },
    ];

    if (hasIntranetAccess(user)) {
      actions.push({
        href: INTRANET_URL,
        icon: "bi-window-sidebar",
        label: "Panel admina",
        text: "Otwórz intranet do obsługi administracji, sprzedaży i harmonogramu.",
      });
    }

    return actions;
  }

  if (hasRole(user, "Customer")) {
    return [
      {
        href: "#shop",
        icon: "bi-bag",
        label: "Sklep",
        text: "Przeglądaj katalog i kupuj kursy.",
      },
      {
        href: "#cart",
        icon: "bi-cart3",
        label: "Koszyk",
        text: "Dokończ zamówienie lub sprawdź wybrane kursy.",
      },
      {
        href: "#buyer-profile",
        icon: "bi-person-lines-fill",
        label: "Profil kupującego",
        text: "Uzupełnij albo sprawdź dane potrzebne do zamówień.",
      },
    ];
  }

  return [
    {
      href: "#shop",
      icon: "bi-bag",
      label: "Sklep",
      text: "Przeglądaj katalog dostępnych kursów.",
    },
  ];
}

export default function ZoneHomePage({ user }: ZoneHomePageProps) {
  const brand = getPortalZoneBrand(user.roles, user.portalZone);
  const isStudent = hasRole(user, "Student");
  const actions = buildActions(user);
  const title = `${brand.line1} ${brand.line2}`;

  return (
    <div className={`page-layout zone-home-page${isStudent ? " zone-home-page-student" : ""}`}>
      <section className="zone-home-hero">
        <span className="zone-home-kicker">{user.displayName || user.email}</span>
        <h1 className="page-layout-title">{title}</h1>
        <p className="zone-home-lead">
          {isStudent
            ? "Tutaj zaczynasz pracę z kursami. Sklep jest osobną zakładką, a przypisane kursy znajdziesz w Moich kursach."
            : "To strona startowa Twojej strefy. Sklep jest osobną zakładką, a narzędzia zależą od roli konta."}
        </p>
      </section>

      <section className="zone-home-actions" aria-label="Skróty strefy">
        {actions.map((action) => (
          <a className="zone-home-action-card" href={action.href} key={action.href}>
            <i className={`bi ${action.icon}`} aria-hidden="true" />
            <span>
              <strong>{action.label}</strong>
              <small>{action.text}</small>
            </span>
          </a>
        ))}
      </section>
    </div>
  );
}
