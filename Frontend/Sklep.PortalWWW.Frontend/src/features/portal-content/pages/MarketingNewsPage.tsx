import Button from "@/components/ui/Button";
import { useMarketingNewsPage } from "@/features/portal-content/hooks/useMarketingNewsPage";

export default function MarketingNewsPage() {
  const page = useMarketingNewsPage();

  return (
    <div className="page-layout marketing-content-page">
      <header className="page-header">
        <h1>Aktualnosci</h1>
        <p>Zarzadzaj aktualnosciami widocznymi na pulpicie portalu.</p>
      </header>

      {page.errorMessage ? <div className="alert alert-danger">{page.errorMessage}</div> : null}
      {page.successMessage ? <div className="alert alert-success">{page.successMessage}</div> : null}

      <div className="marketing-content-grid">
        <section className="marketing-content-list">
          <div className="actions-row">
            <Button onClick={page.startCreate}>Nowa aktualnosc</Button>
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
          <label className="portal-auth-field" htmlFor="newsTitle">
            <span>Tytul</span>
            <input
              id="newsTitle"
              onChange={(event) => page.updateField("title", event.target.value)}
              type="text"
              value={page.formState.title}
            />
          </label>

          <label className="portal-auth-field" htmlFor="newsSummary">
            <span>Podsumowanie</span>
            <input
              id="newsSummary"
              onChange={(event) => page.updateField("summary", event.target.value)}
              type="text"
              value={page.formState.summary}
            />
          </label>

          <label className="portal-auth-field" htmlFor="newsImageUrl">
            <span>URL obrazu</span>
            <input
              id="newsImageUrl"
              onChange={(event) => page.updateField("imageUrl", event.target.value)}
              type="url"
              value={page.formState.imageUrl}
            />
          </label>

          <label className="portal-auth-field" htmlFor="newsBody">
            <span>Tresc</span>
            <textarea
              id="newsBody"
              onChange={(event) => page.updateField("body", event.target.value)}
              rows={8}
              value={page.formState.body}
            />
          </label>

          <label className="checkbox-row">
            <input
              checked={page.formState.isFeatured}
              onChange={(event) => page.updateField("isFeatured", event.target.checked)}
              type="checkbox"
            />
            <span>Wyrozniony</span>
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
