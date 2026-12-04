import { useEffect, useState } from "react";
import type { CurrentUser } from "@/features/auth/types/auth";
import { canViewEnrolledCourses } from "@/features/auth/utils/profileState";
import { orderApi, type MyOrderConfirmation } from "@/features/orders/api/orderApi";
import type { CheckoutStatus } from "@/features/orders/utils/orderConfirmation";

interface OrderConfirmationPageProps {
  orderNumber?: string;
  status: CheckoutStatus;
  currentUser?: CurrentUser | null;
  isRefreshing?: boolean;
}

interface ConfirmationCopy {
  tone: "success" | "danger" | "pending";
  icon: string;
  title: string;
  description: string;
  buttonHref: string;
  buttonLabel: string;
}

function formatMoney(amount: number, currency: string) {
  return `${amount.toFixed(2)} ${currency}`;
}

function getConfirmationCopy({
  status,
  orderNumber,
  currentUser,
  isRefreshing,
}: {
  status: CheckoutStatus;
  orderNumber?: string;
  currentUser: CurrentUser | null;
  isRefreshing: boolean;
}): ConfirmationCopy {
  if (status === "cancelled") {
    return {
      tone: "danger",
      icon: "bi-x-circle-fill",
      title: "Płatność nie została dokończona",
      description: orderNumber
        ? `Płatność zamówienia ${orderNumber} została przerwana albo wymaga sprawdzenia. Kursy zostały w koszyku.`
        : "Płatność została przerwana albo wymaga sprawdzenia. Kursy zostały w koszyku.",
      buttonHref: "#cart",
      buttonLabel: "Wróć do koszyka",
    };
  }

  if (status === "pending") {
    return {
      tone: "pending",
      icon: "bi-hourglass-split",
      title: "Zamówienie złożone",
      description: orderNumber
        ? `Zamówienie ${orderNumber} złożone. Oczekuje na płatność.`
        : "Zamówienie złożone. Oczekuje na płatność.",
      buttonHref: "#cart",
      buttonLabel: "Wróć do koszyka",
    };
  }

  const hasStudentAccess = currentUser ? canViewEnrolledCourses(currentUser) : false;

  if (isRefreshing) {
    return {
      tone: "success",
      icon: "bi-arrow-repeat",
      title: "Potwierdzam zakup",
      description: "Odświeżam konto po płatności.",
      buttonHref: hasStudentAccess ? "#my-courses" : "#home",
      buttonLabel: hasStudentAccess ? "Przejdź do moich kursów" : "Wróć na stronę główną",
    };
  }

  const orderPart = orderNumber
    ? `Zamówienie ${orderNumber} opłacone.`
    : "Zamówienie zostało opłacone.";

  if (hasStudentAccess) {
    return {
      tone: "success",
      icon: "bi-check-circle-fill",
      title: "Zamówienie opłacone",
      description: orderNumber
        ? `Zamówienie ${orderNumber} opłacone. Kurs dodano do Twoich kursów.`
        : "Zamówienie opłacone. Kurs dodano do Twoich kursów.",
      buttonHref: "#my-courses",
      buttonLabel: "Przejdź do moich kursów",
    };
  }

  const institutionalEmail = currentUser?.institutionalEmail?.trim();
  let description = orderPart;

  if (institutionalEmail) {
    description = currentUser?.hasLinkedPortalStudentAccount
      ? `${orderPart} Zaloguj się kontem studenckim (${institutionalEmail}) w zakładce Kursy. Hasło tymczasowe wysłano na ${currentUser.email}.`
      : `${orderPart} Mail studencki: ${institutionalEmail}.`;
  } else if (currentUser?.hasLinkedPortalStudentAccount) {
    description = `${orderPart} Sprawdź e-mail (${currentUser.email}) i zaloguj się kontem studenckim, aby zobaczyć kursy w zakładce Kursy.`;
  }

  return {
    tone: "success",
    icon: "bi-check-circle-fill",
    title: "Zamówienie opłacone",
    description,
    buttonHref: "#home",
    buttonLabel: "Wróć na stronę główną",
  };
}

export default function OrderConfirmationPage({
  orderNumber,
  status,
  currentUser = null,
  isRefreshing = false,
}: OrderConfirmationPageProps) {
  const copy = getConfirmationCopy({
    status,
    orderNumber,
    currentUser,
    isRefreshing,
  });
  const [order, setOrder] = useState<MyOrderConfirmation | null>(null);
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [invoiceError, setInvoiceError] = useState("");

  useEffect(() => {
    if (status !== "success" || !orderNumber) {
      setOrder(null);
      return;
    }

    let cancelled = false;

    const loadOrder = async () => {
      setIsLoadingOrder(true);
      setInvoiceError("");

      for (let attempt = 0; attempt < 6; attempt += 1) {
        try {
          const nextOrder = await orderApi.getMyOrder(orderNumber);
          if (cancelled) {
            return;
          }

          setOrder(nextOrder);
          if (nextOrder.canDownloadInvoice) {
            break;
          }
        } catch {
          if (cancelled) {
            return;
          }

          setInvoiceError("Nie udało się pobrać szczegółów zamówienia.");
        }

        await new Promise((resolve) => {
          window.setTimeout(resolve, 1000);
        });
      }

      if (!cancelled) {
        setIsLoadingOrder(false);
      }
    };

    void loadOrder();

    return () => {
      cancelled = true;
    };
  }, [orderNumber, status]);

  const handleDownloadInvoice = async () => {
    if (!orderNumber) {
      return;
    }

    setIsDownloading(true);
    setInvoiceError("");

    try {
      await orderApi.downloadInvoice(orderNumber);
    } catch {
      setInvoiceError("Nie udało się pobrać faktury PDF.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="empty-state order-confirmation-page">
      <div className="empty-state-card">
        <i
          className={`bi ${copy.icon} order-confirmation-icon is-${copy.tone}`}
          aria-hidden="true"
        />
        <p className="empty-state-title">{copy.title}</p>
        <p className="home-section-subtitle">{copy.description}</p>

        {status === "success" && order ? (
          <div className="order-confirmation-summary">
            <div className="order-confirmation-summary-row">
              <span>Kwota</span>
              <strong>{formatMoney(order.totalAmount, order.currency)}</strong>
            </div>
            {order.items.length > 0 ? (
              <ul className="order-confirmation-items">
                {order.items.map((item) => (
                  <li key={`${item.courseCode}-${item.courseTitle}`}>
                    <span>
                      {item.courseTitle}
                      {item.courseCode ? ` (${item.courseCode})` : ""}
                    </span>
                    <span>{formatMoney(item.lineTotal, order.currency)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {order.invoiceNumber ? (
              <p className="order-confirmation-invoice-number">Faktura {order.invoiceNumber}</p>
            ) : isLoadingOrder ? (
              <p className="order-confirmation-invoice-number">Wystawiam fakturę...</p>
            ) : null}
            <button
              className="btn btn-secondary order-confirmation-button"
              disabled={!order.canDownloadInvoice || isDownloading}
              onClick={() => void handleDownloadInvoice()}
              type="button"
            >
              {isDownloading ? "Pobieranie..." : "Pobierz fakturę PDF"}
            </button>
          </div>
        ) : null}

        {invoiceError ? <p className="order-confirmation-error">{invoiceError}</p> : null}

        <a className="btn btn-primary order-confirmation-button" href={copy.buttonHref}>
          {copy.buttonLabel}
        </a>
      </div>
    </div>
  );
}
