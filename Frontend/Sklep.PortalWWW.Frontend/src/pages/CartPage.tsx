import type { CartItem } from "@/features/cart/types/cart";
import type { CurrentUser } from "@/features/auth/types/auth";
import { hasCompleteBuyerContext, requiresBuyerProfile } from "@/features/auth/utils/profileState";
import { formatPrice } from "@/utils/formatPrice";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CartPageProps {
  items: CartItem[];
  total: number;
  onRemoveItem: (courseId: number) => void;
  currentUser?: CurrentUser | null;
  isSubmittingCheckout?: boolean;
  onCheckout?: () => void;
}

export default function CartPage({
  items,
  total,
  onRemoveItem,
  currentUser = null,
  isSubmittingCheckout = false,
  onCheckout,
}: CartPageProps) {
  const isLoggedIn = Boolean(currentUser);
  const needsBuyerProfile = currentUser ? requiresBuyerProfile(currentUser) : false;
  const canCheckout =
    isLoggedIn && (currentUser?.hasStudentProfile || hasCompleteBuyerContext(currentUser!));

  if (items.length === 0) {
    return (
      <div className="empty-state cart-empty-state">
        <div className="empty-state-card">
          <i className="bi bi-cart3 cart-empty-icon" aria-hidden="true" />
          <p className="empty-state-title">Twój koszyk jest pusty.</p>
          <p className="home-section-subtitle">
            Zapoznaj się z naszą ofertą kursów. Wybrane szkolenia pojawią się tutaj.
          </p>
          <a className="btn btn-primary" href="#courses">
            Przejdź do listy kursów
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout cart-page">
      <div className="page-layout-header cart-page-header">
        <div>
          <h1 className="page-layout-title">Mój koszyk</h1>
          <p className="home-section-subtitle">
            {items.length === 1 ? "1 kurs" : `${items.length} kursy`}
          </p>
        </div>
        <a className="btn btn-outline" href="#courses">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Kontynuuj zakupy
        </a>
      </div>

      <div className="cart-page-body">
        <section className="cart-items" aria-label="Pozycje koszyka">
          {items.map((item) => {
            const imageUrl = resolveMediaUrl(item.imageUrl);

            return (
              <article className="cart-item" key={item.id}>
                <a className="cart-item-media" href={`#courses/${item.id}`} aria-label={item.title}>
                  {imageUrl ? (
                    <img className="cart-item-image" src={imageUrl} alt={item.title} />
                  ) : (
                    <span className="cart-item-image cart-item-image-placeholder">
                      <i className="bi bi-book" aria-hidden="true" />
                    </span>
                  )}
                </a>

                <div className="cart-item-main">
                  {item.categoryName && (
                    <span className="cart-item-category">{item.categoryName}</span>
                  )}
                  <a className="cart-item-title" href={`#courses/${item.id}`}>
                    {item.title}
                  </a>
                </div>

                <strong className={`cart-item-price ${item.price === 0 ? "is-free" : ""}`}>
                  {formatPrice(item.price)}
                </strong>

                <button
                  type="button"
                  className="cart-item-remove"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`Usuń z koszyka: ${item.title}`}
                >
                  <i className="bi bi-trash3" aria-hidden="true" />
                  Usuń
                </button>
              </article>
            );
          })}
        </section>

        <aside className="cart-summary" aria-label="Podsumowanie koszyka">
          <span className="cart-summary-label">Suma</span>
          <strong className={`cart-summary-total ${total === 0 ? "is-free" : ""}`}>
            {formatPrice(total)}
          </strong>

          {!isLoggedIn ? (
            <>
              <p className="cart-summary-note">
                Aby złożyć zamówienie, zaloguj się lub utwórz konto.
              </p>
              <a className="btn btn-primary cart-summary-button" href="#login">
                Zaloguj się
              </a>
            </>
          ) : needsBuyerProfile ? (
            <>
              <p className="cart-summary-note">
                Przed złożeniem zamówienia uzupełnij profil kupującego.
              </p>
              <a className="btn btn-primary cart-summary-button" href="#buyer-profile">
                Uzupełnij profil kupującego
              </a>
            </>
          ) : canCheckout ? (
            <>
              <p className="cart-summary-note">
                Po złożeniu zamówienia otrzymasz potwierdzenie i dostęp do zakupionych kursów.
              </p>
              <button
                className="btn btn-primary cart-summary-button"
                disabled={isSubmittingCheckout}
                type="button"
                onClick={onCheckout}
              >
                {isSubmittingCheckout ? "Składanie zamówienia..." : "Złóż zamówienie"}
              </button>
            </>
          ) : null}

          <a className="btn btn-outline cart-summary-secondary-button" href="#courses">
            Kontynuuj zakupy
          </a>
        </aside>
      </div>
    </div>
  );
}
