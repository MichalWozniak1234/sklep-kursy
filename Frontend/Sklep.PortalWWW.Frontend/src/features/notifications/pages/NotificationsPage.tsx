import { useEffect, useState, type MouseEvent } from "react";
import Pagination from "@/components/common/Pagination";
import {
  NOTIFICATIONS_PAGE_SIZE,
  notificationsApi,
} from "@/features/notifications/api/notificationsApi";
import type { PortalNotification } from "@/features/notifications/types/notification";

function formatNotificationDate(createdAtUtc: string) {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(createdAtUtc));
}

function getNotificationBadge(type: string) {
  if (type.includes("grade")) {
    return "Ocena";
  }

  if (type.includes("task")) {
    return "Zadanie";
  }

  if (type === "order") {
    return "Zakup";
  }

  if (type === "student-account") {
    return "Konto";
  }

  if (type === "test") {
    return "Test";
  }

  return "Info";
}

function normalizeNotificationHref(linkUrl: string) {
  if (!linkUrl) {
    return null;
  }

  if (linkUrl.startsWith("#")) {
    return linkUrl;
  }

  const hashIndex = linkUrl.indexOf("#");
  if (hashIndex >= 0) {
    return linkUrl.slice(hashIndex);
  }

  const trimmedPath = linkUrl.replace(/^\/+/, "");
  return trimmedPath ? `#${trimmedPath}` : null;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<PortalNotification[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      try {
        setIsLoading(true);
        setError(null);
        const result = await notificationsApi.getMyNotifications({
          page,
          pageSize: NOTIFICATIONS_PAGE_SIZE,
        });
        if (!cancelled) {
          setNotifications(result.items);
          setTotalCount(result.totalCount);
          setTotalPages(result.totalPages);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Nie udało się załadować powiadomień.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [page]);

  async function handleNotificationClick(
    event: MouseEvent<HTMLAnchorElement>,
    notification: PortalNotification,
  ) {
    const targetHash = normalizeNotificationHref(notification.linkUrl);
    if (!targetHash) {
      return;
    }

    event.preventDefault();
    if (!notification.isRead) {
      void notificationsApi.markAsRead(notification.id);
      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, readAtUtc: item.readAtUtc ?? new Date().toISOString() }
            : item,
        ),
      );
    }

    if (window.location.hash === targetHash) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }

    window.location.hash = targetHash;
  }

  return (
    <div className="page-layout notifications-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Powiadomienia</span>
      </nav>

      <div className="notifications-page-header">
        <div>
          <p className="notifications-page-eyebrow">Centrum powiadomień</p>
          <h1>Powiadomienia</h1>
        </div>
      </div>

      <div className="notifications-page-summary">
        <span>{totalCount} wszystkich</span>
      </div>

      <div className="page-layout-body">
        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie powiadomień...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak powiadomień</p>
            <p className="home-section-subtitle">
              Tutaj pojawią się informacje o ocenach, zadaniach, testach i zakupach.
            </p>
          </div>
        ) : (
          <>
            <ul className="notifications-page-list">
              {notifications.map((notification) => {
                const href = normalizeNotificationHref(notification.linkUrl);
                const content = (
                  <>
                    <span className="notifications-page-row__accent" aria-hidden="true" />
                    <span className="notifications-page-row__content">
                      <span className="notifications-page-row__head">
                        <strong>{notification.title}</strong>
                        <span className="notifications-page-row__badges">
                          <span className="dashboard-badge dashboard-badge--blue">
                            {getNotificationBadge(notification.type)}
                          </span>
                        </span>
                      </span>
                      <span className="notifications-page-row__body">{notification.body}</span>
                      <span className="notifications-page-row__date">
                        {formatNotificationDate(notification.createdAtUtc)}
                      </span>
                    </span>
                  </>
                );

                return (
                  <li key={notification.id}>
                    {href ? (
                      <a
                        className="notifications-page-row"
                        href={href}
                        onClick={(event) => handleNotificationClick(event, notification)}
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="notifications-page-row">{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            <Pagination
              currentPage={page}
              onPageChange={setPage}
              pageSize={NOTIFICATIONS_PAGE_SIZE}
              totalItems={totalCount}
              totalPages={totalPages}
            />
          </>
        )}
      </div>
    </div>
  );
}
