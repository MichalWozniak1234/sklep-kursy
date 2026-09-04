import Button from "@/components/ui/Button";
import FormStatusToast from "@/components/common/FormStatusToast";
import Pagination from "@/components/common/Pagination";
import { ANNOUNCEMENT_PAGE_SIZE } from "@/features/portal-content/api/portalContentApi";
import { PORTAL_CONTENT_TARGET_AUDIENCE_OPTIONS } from "@/features/portal-content/types/portalContent";
import { useMarketingAnnouncementsPage } from "@/features/portal-content/hooks/useMarketingAnnouncementsPage";

function formatDate(value: string | null) {
  if (!value) {
    return "Nie opublikowano";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getPreview(value: string, maxLength = 70) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(0, maxLength - 3))}...`;
}

export default function MarketingAnnouncementsPage() {
  const page = useMarketingAnnouncementsPage();
  const isEditing = page.selectedId !== null;

  return (
    <div className="page-layout marketing-announcements-page">
      <FormStatusToast errorMessage={page.errorMessage} successMessage={page.successMessage} />

      <section className="marketing-admin-hero">
        <div>
          <p className="marketing-admin-eyebrow">Panel publikacji</p>
          <h1>Komunikaty</h1>
          <p>Zarządzaj komunikatami widocznymi dla studentów, pracowników i klientów.</p>
        </div>
        <div className="marketing-admin-hero__actions">
          <Button onClick={page.startCreate}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
            Nowy komunikat
          </Button>
          <Button onClick={() => void page.loadItems()} variant="outline">
            <i className="bi bi-arrow-clockwise" aria-hidden="true" />
            Odśwież
          </Button>
        </div>
      </section>

      <div className="marketing-announcements-layout">
        <section className="marketing-admin-panel marketing-admin-list-panel">
          <div className="marketing-admin-panel__head">
            <div>
              <h2>Lista komunikatów</h2>
              <p>{page.totalCount} wpisów</p>
            </div>
            {page.isLoading ? <span className="marketing-admin-loader">Ładowanie...</span> : null}
          </div>

          <div className="marketing-announcements-table" role="table">
            <div className="marketing-announcements-table__header" role="row">
              <span>Tytuł</span>
              <span>Odbiorcy</span>
              <span>Status</span>
              <span>Publikacja</span>
            </div>

            {page.items.length === 0 && !page.isLoading ? (
              <div className="marketing-announcements-empty">
                <i className="bi bi-megaphone" aria-hidden="true" />
                <p>Brak komunikatów do wyświetlenia.</p>
              </div>
            ) : (
              page.items.map((item) => (
                <button
                  className={`marketing-announcements-row${
                    page.selectedId === item.id ? " is-active" : ""
                  }`}
                  key={item.id}
                  onClick={() => void page.selectItem(item)}
                  type="button"
                >
                  <span className="marketing-announcements-row__title">
                    {item.imageUrl ? (
                      <img alt="" src={item.imageUrl} />
                    ) : (
                      <span className="marketing-announcements-row__icon">
                        <i className="bi bi-card-text" aria-hidden="true" />
                      </span>
                    )}
                      <span>
                        <strong>{item.title}</strong>
                      <small title={item.body}>{getPreview(item.body)}</small>
                      </span>
                  </span>
                  <span>{item.targetAudienceLabel}</span>
                  <span className={`marketing-status${item.isPublished ? " is-live" : ""}`}>
                    {item.isPublished ? "Opublikowany" : "Szkic"}
                  </span>
                  <span>{formatDate(item.publishedAtUtc)}</span>
                </button>
              ))
            )}
          </div>

          <Pagination
            currentPage={page.page}
            onPageChange={page.setPage}
            pageSize={ANNOUNCEMENT_PAGE_SIZE}
            totalItems={page.totalCount}
            totalPages={page.totalPages}
          />
        </section>

        <section className="marketing-admin-panel marketing-admin-form-panel">
          <div className="marketing-admin-panel__head">
            <div>
              <h2>{isEditing ? "Edytuj komunikat" : "Nowy komunikat"}</h2>
              <p>{isEditing ? page.formState.title || "Edycja" : "Uzupełnij treść i odbiorców"}</p>
            </div>
          </div>

          <div className="marketing-admin-form">
            <label className="marketing-field" htmlFor="announcementTitle">
              <span>Tytuł</span>
              <input
                id="announcementTitle"
                onChange={(event) => page.updateField("title", event.target.value)}
                placeholder="Np. Zmiana harmonogramu zajęć"
                type="text"
                value={page.formState.title}
              />
            </label>

            <label className="marketing-field" htmlFor="announcementBody">
              <span>Treść</span>
              <textarea
                id="announcementBody"
                onChange={(event) => page.updateField("body", event.target.value)}
                placeholder="Wpisz pełną treść komunikatu..."
                rows={8}
                value={page.formState.body}
              />
            </label>

            <div className="marketing-admin-form__grid">
              <label className="marketing-field" htmlFor="announcementAudience">
                <span>Odbiorcy</span>
                <select
                  id="announcementAudience"
                  onChange={(event) => page.updateField("targetAudience", Number(event.target.value))}
                  value={String(page.formState.targetAudience)}
                >
                  {PORTAL_CONTENT_TARGET_AUDIENCE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="marketing-switch">
                <input
                  checked={page.formState.isPublished}
                  onChange={(event) => page.updateField("isPublished", event.target.checked)}
                  type="checkbox"
                />
                <span />
                Opublikowany
              </label>
            </div>

            <div className="marketing-image-field">
              <div className="marketing-image-field__head">
                <span>Zdjęcie</span>
                {page.formState.imageUrl ? (
                  <button type="button" onClick={page.clearImage}>
                    Usuń zdjęcie
                  </button>
                ) : null}
              </div>

              <label className="marketing-image-dropzone">
                {page.formState.imageUrl ? (
                  <img alt="Podgląd zdjęcia komunikatu" src={page.formState.imageUrl} />
                ) : (
                  <span>
                    <i className="bi bi-image" aria-hidden="true" />
                    Dodaj zdjęcie do komunikatu
                  </span>
                )}
                <input
                  accept="image/*"
                  type="file"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      page.attachImage(file);
                    }
                    event.target.value = "";
                  }}
                />
              </label>
            </div>

            <div className="marketing-admin-form__actions">
              <Button disabled={page.isSaving} onClick={() => void page.save()}>
                {page.isSaving ? "Zapisywanie..." : "Zapisz"}
              </Button>
              {page.selectedId !== null ? (
                <Button disabled={page.isSaving} onClick={() => void page.remove()} variant="outline">
                  Usuń
                </Button>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
