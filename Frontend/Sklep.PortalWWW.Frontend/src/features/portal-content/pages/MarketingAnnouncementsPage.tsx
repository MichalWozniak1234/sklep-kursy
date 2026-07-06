import Button from "@/components/ui/Button";
import { PORTAL_CONTENT_TARGET_AUDIENCE_OPTIONS } from "@/features/portal-content/types/portalContent";
import { useMarketingAnnouncementsPage } from "@/features/portal-content/hooks/useMarketingAnnouncementsPage";

export default function MarketingAnnouncementsPage() {
  const page = useMarketingAnnouncementsPage();

  return (
    <div className="page-layout marketing-content-page">
      <header className="page-header">
        <h1>Komunikaty</h1>
        <p>Zarzadzaj komunikatami widocznymi na pulpicie portalu.</p>
      </header>

      {page.errorMessage ? <div className="alert alert-danger">{page.errorMessage}</div> : null}
      {page.successMessage ? <div className="alert alert-success">{page.successMessage}</div> : null}

      <div className="marketing-content-grid">
        <section className="marketing-content-list">
          <div className="actions-row">
            <Button onClick={page.startCreate}>Nowy komunikat</Button>
            <Button onClick={() => void page.loadItems()} variant="outline">
              Odswiez
            </Button>
          </div>
          {page.isLoading ? <p>Ladowanie...</p> : null}
          <ul className="marketing-item-list">
            {page.items.map((item) => (
              <li key={item.id}>
                <button
                  className={page.selectedId === item.id ? "is-active" : ""}
                  onClick={() => page.selectItem(item)}
                  type="button"
                >
                  <strong>{item.title}</strong>
                  <span>{item.isPublished ? "Opublikowany" : "Szkic"}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="marketing-content-form">
          <label className="portal-auth-field" htmlFor="announcementTitle">
            <span>Tytul</span>
            <input
              id="announcementTitle"
              onChange={(event) => page.updateField("title", event.target.value)}
              type="text"
              value={page.formState.title}
            />
          </label>

          <label className="portal-auth-field" htmlFor="announcementBody">
            <span>Tresc</span>
            <textarea
              id="announcementBody"
              onChange={(event) => page.updateField("body", event.target.value)}
              rows={8}
              value={page.formState.body}
            />
          </label>

          <label className="portal-auth-field" htmlFor="announcementAudience">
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

          <label className="checkbox-row">
            <input
              checked={page.formState.isPublished}
              onChange={(event) => page.updateField("isPublished", event.target.checked)}
              type="checkbox"
            />
            <span>Opublikowany</span>
          </label>

          <div className="actions-row">
            <Button disabled={page.isSaving} onClick={() => void page.save()}>
              {page.isSaving ? "Zapisywanie..." : "Zapisz"}
            </Button>
            {page.selectedId !== null ? (
              <Button disabled={page.isSaving} onClick={() => void page.remove()} variant="outline">
                Usun
              </Button>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
