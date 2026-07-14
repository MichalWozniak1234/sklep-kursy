import { useEffect, useMemo, useState } from "react";
import { portalContentApi } from "@/features/portal-content/api/portalContentApi";
import type { PortalUserAnnouncement } from "@/features/portal-content/types/portalContent";

interface UserAnnouncementsPageProps {
  activeAnnouncementId?: number;
}

function formatAnnouncementDate(value: string | null) {
  if (!value) {
    return "Brak daty publikacji";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getAnnouncementPreview(body: string) {
  const normalized = body.replace(/\s+/g, " ").trim();
  if (normalized.length <= 120) {
    return normalized;
  }

  return `${normalized.slice(0, 117)}...`;
}

export default function UserAnnouncementsPage({
  activeAnnouncementId,
}: UserAnnouncementsPageProps) {
  const [announcements, setAnnouncements] = useState<PortalUserAnnouncement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const selectedAnnouncement = useMemo(
    () =>
      activeAnnouncementId
        ? announcements.find((announcement) => announcement.id === activeAnnouncementId)
        : null,
    [activeAnnouncementId, announcements],
  );
  const unreadCount = announcements.filter((announcement) => !announcement.isRead).length;

  useEffect(() => {
    let cancelled = false;

    async function loadAnnouncements() {
      try {
        setIsLoading(true);
        setError(null);
        const result = await portalContentApi.getMyAnnouncements();
        if (!cancelled) {
          setAnnouncements(result);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Nie udało się załadować komunikatów.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadAnnouncements();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedAnnouncement || selectedAnnouncement.isRead) {
      return;
    }

    void portalContentApi.markMyAnnouncementAsRead(selectedAnnouncement.id);
    setAnnouncements((current) =>
      current.map((announcement) =>
        announcement.id === selectedAnnouncement.id
          ? {
              ...announcement,
              isRead: true,
              readAtUtc: announcement.readAtUtc ?? new Date().toISOString(),
            }
          : announcement,
      ),
    );
  }, [selectedAnnouncement]);

  if (activeAnnouncementId && !isLoading && !selectedAnnouncement && !error) {
    return (
      <div className="page-layout user-announcements-page">
        <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
          <a href="#home">Strona główna</a>
          <span aria-hidden="true">&gt;</span>
          <a href="#announcements">Komunikaty</a>
          <span aria-hidden="true">&gt;</span>
          <span>Nie znaleziono</span>
        </nav>

        <div className="empty-state">
          <p className="empty-state-title">Nie znaleziono komunikatu</p>
          <p className="home-section-subtitle">
            Komunikat mógł zostać usunięty albo nie jest dostępny dla Twojej strefy.
          </p>
        </div>
      </div>
    );
  }

  if (selectedAnnouncement) {
    return (
      <div className="page-layout user-announcements-page">
        <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
          <a href="#home">Strona główna</a>
          <span aria-hidden="true">&gt;</span>
          <a href="#announcements">Komunikaty</a>
          <span aria-hidden="true">&gt;</span>
          <span>Szczegóły</span>
        </nav>

        <article className="user-announcement-detail">
          <header className="user-announcement-detail__header">
            <div>
              <p className="user-announcements-eyebrow">Komunikat</p>
              <h1>{selectedAnnouncement.title}</h1>
            </div>
            <span className="user-announcements-status is-read">Odczytany</span>
          </header>

          <div className="user-announcement-detail__meta">
            <span>{formatAnnouncementDate(selectedAnnouncement.publishedAtUtc)}</span>
            <span>{selectedAnnouncement.targetAudienceLabel}</span>
            {selectedAnnouncement.authorName ? <span>{selectedAnnouncement.authorName}</span> : null}
          </div>

          {selectedAnnouncement.imageUrl ? (
            <img
              alt=""
              className="user-announcement-detail__image"
              src={selectedAnnouncement.imageUrl}
            />
          ) : null}

          <div className="user-announcement-detail__body">
            {selectedAnnouncement.body.split(/\n{2,}/).map((paragraph, index) => (
              <p key={`${selectedAnnouncement.id}-${index}`}>{paragraph}</p>
            ))}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="page-layout user-announcements-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Komunikaty</span>
      </nav>

      <div className="user-announcements-header">
        <div>
          <p className="user-announcements-eyebrow">Centrum komunikatów</p>
          <h1>Komunikaty</h1>
        </div>
        <div className="user-announcements-summary" aria-label="Podsumowanie komunikatów">
          <span>{announcements.length} wszystkich</span>
          <span>{unreadCount} nie odczytanych</span>
        </div>
      </div>

      <div className="page-layout-body">
        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie komunikatów...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak komunikatów</p>
            <p className="home-section-subtitle">
              Tutaj pojawią się komunikaty opublikowane dla Twojej strefy portalu.
            </p>
          </div>
        ) : (
          <ul className="user-announcements-list">
            {announcements.map((announcement) => (
              <li key={announcement.id}>
                <a
                  className={`user-announcements-row${
                    announcement.isRead ? " is-read" : " is-unread"
                  }`}
                  href={`#announcements/${announcement.id}`}
                >
                  <span className="user-announcements-row__accent" aria-hidden="true" />
                  {announcement.imageUrl ? (
                    <img alt="" className="user-announcements-row__image" src={announcement.imageUrl} />
                  ) : null}
                  <span className="user-announcements-row__content">
                    <span className="user-announcements-row__head">
                      <span className="user-announcements-row__title">
                        <strong>{announcement.title}</strong>
                        <span>{getAnnouncementPreview(announcement.body)}</span>
                      </span>
                      <span
                        className={`user-announcements-status${
                          announcement.isRead ? " is-read" : " is-unread"
                        }`}
                      >
                        {announcement.isRead ? "Odczytany" : "Nie odczytany"}
                      </span>
                    </span>
                    <span className="user-announcements-row__meta">
                      <span>{formatAnnouncementDate(announcement.publishedAtUtc)}</span>
                      <span>{announcement.targetAudienceLabel}</span>
                    </span>
                  </span>
                  <i className="bi bi-chevron-right" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
