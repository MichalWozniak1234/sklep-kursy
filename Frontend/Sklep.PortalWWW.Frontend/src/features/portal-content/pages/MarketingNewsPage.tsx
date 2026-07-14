import Button from "@/components/ui/Button";
import FormStatusToast from "@/components/common/FormStatusToast";
import { useMarketingNewsPage } from "@/features/portal-content/hooks/useMarketingNewsPage";
import { PORTAL_NEWS_IMAGE_ORIENTATION_OPTIONS } from "@/features/portal-content/types/portalContent";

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

function getPreview(value: string, maxLength = 86) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(0, maxLength - 3))}...`;
}

export default function MarketingNewsPage() {
  const page = useMarketingNewsPage();
  const selectedItem = page.items.find((item) => item.id === page.selectedId);

  return (
    <div className="page-layout marketing-announcements-page">
      <FormStatusToast errorMessage={page.errorMessage} successMessage={page.successMessage} />

      <section className="marketing-admin-hero">
        <div>
          <p className="marketing-admin-eyebrow">Panel publikacji</p>
          <h1>Aktualności</h1>
          <p>Zarządzaj aktualnościami widocznymi na pulpicie portalu.</p>
        </div>
        <div className="marketing-admin-hero__actions">
          <Button onClick={page.startCreate}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
            Nowa aktualność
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
              <h2>Lista aktualności</h2>
              <p>{page.items.length} wpisów</p>
            </div>
            {page.isLoading ? <span className="marketing-admin-loader">Ładowanie...</span> : null}
          </div>

          <div className="marketing-announcements-table" role="table">
            <div className="marketing-announcements-table__header marketing-news-table__header" role="row">
              <span>Tytuł</span>
              <span>Status</span>
              <span>Wyróżnienie</span>
              <span>Publikacja</span>
            </div>

            {page.items.length === 0 && !page.isLoading ? (
              <div className="marketing-announcements-empty">
                <i className="bi bi-newspaper" aria-hidden="true" />
                <p>Brak aktualności do wyświetlenia.</p>
              </div>
            ) : (
              page.items.map((item) => (
                <button
                  className={`marketing-announcements-row marketing-news-row${
                    page.selectedId === item.id ? " is-active" : ""
                  }`}
                  key={item.id}
                  onClick={() => page.selectItem(item)}
                  type="button"
                >
                  <span className="marketing-announcements-row__title">
                    {item.imageUrl ? (
                      <img alt="" src={item.imageUrl} />
                    ) : (
                      <span className="marketing-announcements-row__icon">
                        <i className="bi bi-newspaper" aria-hidden="true" />
                      </span>
                    )}
                      <span>
                        <strong>{item.title}</strong>
                      <small title={item.summary}>{getPreview(item.summary)}</small>
                      </span>
                  </span>
                  <span className={`marketing-status${item.isPublished ? " is-live" : ""}`}>
                    {item.isPublished ? "Opublikowana" : "Szkic"}
                  </span>
                  <span className={`marketing-status${item.isFeatured ? " is-featured" : ""}`}>
                    {item.isFeatured ? "Wyróżniona" : "Standard"}
                  </span>
                  <span>{formatDate(item.publishedAtUtc)}</span>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="marketing-admin-panel marketing-admin-form-panel">
          <div className="marketing-admin-panel__head">
            <div>
              <h2>{selectedItem ? "Edytuj aktualność" : "Nowa aktualność"}</h2>
              <p>{selectedItem ? selectedItem.title : "Uzupełnij treść i zdjęcie"}</p>
            </div>
          </div>

          <div className="marketing-admin-form">
            <label className="marketing-field" htmlFor="newsTitle">
              <span>Tytuł</span>
              <input
                id="newsTitle"
                onChange={(event) => page.updateField("title", event.target.value)}
                placeholder="Np. Nowe kursy w ofercie"
                type="text"
                value={page.formState.title}
              />
            </label>

            <label className="marketing-field" htmlFor="newsSummary">
              <span>Podsumowanie</span>
              <input
                id="newsSummary"
                onChange={(event) => page.updateField("summary", event.target.value)}
                placeholder="Krótki opis widoczny na listach i pulpicie"
                type="text"
                value={page.formState.summary}
              />
            </label>

            <label className="marketing-field" htmlFor="newsBody">
              <span>Treść</span>
              <textarea
                id="newsBody"
                onChange={(event) => page.updateField("body", event.target.value)}
                placeholder="Wpisz pełną treść aktualności..."
                rows={8}
                value={page.formState.body}
              />
            </label>

            <div className="marketing-admin-form__grid marketing-admin-form__grid--switches">
              <label className="marketing-switch">
                <input
                  checked={page.formState.isFeatured}
                  onChange={(event) => page.updateField("isFeatured", event.target.checked)}
                  type="checkbox"
                />
                <span />
                Wyróżniona
              </label>

              <label className="marketing-switch">
                <input
                  checked={page.formState.isPublished}
                  onChange={(event) => page.updateField("isPublished", event.target.checked)}
                  type="checkbox"
                />
                <span />
                Opublikowana
              </label>
            </div>

            <fieldset className="marketing-segmented-field">
              <legend>Ułożenie zdjęcia</legend>
              <div className="marketing-segmented-control">
                {PORTAL_NEWS_IMAGE_ORIENTATION_OPTIONS.map((option) => (
                  <label key={option.value}>
                    <input
                      checked={page.formState.imageOrientation === option.value}
                      onChange={() => page.updateField("imageOrientation", option.value)}
                      type="radio"
                      value={option.value}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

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
                  <img
                    alt="Podgląd zdjęcia aktualności"
                    className={`is-${page.formState.imageOrientation}`}
                    src={page.formState.imageUrl}
                  />
                ) : (
                  <span>
                    <i className="bi bi-image" aria-hidden="true" />
                    {page.isUploadingImage ? "Wgrywanie zdjęcia..." : "Dodaj zdjęcie do aktualności"}
                  </span>
                )}
                <input
                  accept="image/jpeg,image/png,image/webp"
                  disabled={page.isUploadingImage}
                  type="file"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void page.attachImage(file);
                    }
                    event.target.value = "";
                  }}
                />
              </label>
            </div>

            <label className="marketing-field" htmlFor="newsImageUrl">
              <span>Adres zdjęcia</span>
              <input
                id="newsImageUrl"
                onChange={(event) => page.updateField("imageUrl", event.target.value)}
                placeholder="Możesz wkleić URL zamiast uploadu"
                type="url"
                value={page.formState.imageUrl.startsWith("data:") ? "" : page.formState.imageUrl}
              />
            </label>

            <label className="marketing-field" htmlFor="newsLinkUrl">
              <span>Link po kliknięciu</span>
              <input
                id="newsLinkUrl"
                onChange={(event) => page.updateField("linkUrl", event.target.value)}
                placeholder="Puste = strona szczegółów; np. https://... albo #courses"
                type="text"
                value={page.formState.linkUrl}
              />
            </label>

            <div className="marketing-admin-form__actions">
              <Button disabled={page.isSaving || page.isUploadingImage} onClick={() => void page.save()}>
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
