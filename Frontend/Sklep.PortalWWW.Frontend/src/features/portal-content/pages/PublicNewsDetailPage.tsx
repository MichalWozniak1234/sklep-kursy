import { useEffect, useState } from "react";
import { portalContentApi } from "@/features/portal-content/api/portalContentApi";
import type { PortalPublishedNewsArticle } from "@/features/portal-content/types/portalContent";

interface PublicNewsDetailPageProps {
  articleId: number;
}

function formatNewsDate(value: string | null) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function splitArticleBody(body: string, summary: string) {
  const normalizedBody = body.trim();
  const normalizedSummary = summary.trim();

  if (normalizedSummary) {
    return {
      lead: normalizedSummary,
      rest: normalizedBody,
    };
  }

  const paragraphs = normalizedBody.split(/\n\s*\n/).filter(Boolean);
  if (paragraphs.length <= 1) {
    return {
      lead: normalizedBody,
      rest: "",
    };
  }

  return {
    lead: paragraphs[0],
    rest: paragraphs.slice(1).join("\n\n"),
  };
}

export default function PublicNewsDetailPage({ articleId }: PublicNewsDetailPageProps) {
  const [article, setArticle] = useState<PortalPublishedNewsArticle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const publishedDate = article ? formatNewsDate(article.publishedAtUtc) : null;
  const articleText = article ? splitArticleBody(article.body, article.summary) : null;

  useEffect(() => {
    let cancelled = false;

    async function loadArticle() {
      try {
        setIsLoading(true);
        setError(null);
        const result = await portalContentApi.getPublishedNewsArticle(articleId);
        if (!cancelled) {
          setArticle(result);
        }
      } catch {
        if (!cancelled) {
          setError("Nie udało się załadować aktualności.");
          setArticle(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadArticle();

    return () => {
      cancelled = true;
    };
  }, [articleId]);

  return (
    <div className="page-layout public-news-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <a href="#news">Aktualności</a>
        <span aria-hidden="true">&gt;</span>
        <span>Szczegóły</span>
      </nav>

      <div className="page-layout-body">
        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
            <a className="btn btn-outline" href="#news">
              Wróć do aktualności
            </a>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie aktualności...</p>
          </div>
        ) : article ? (
          <article className="public-news-detail">
            <div className="public-news-detail__top">
              {article.imageUrl ? (
                <img
                  alt=""
                  className={`public-news-detail__image is-${article.imageOrientation ?? "horizontal"}`}
                  src={article.imageUrl}
                />
              ) : (
                <div className="public-news-detail__image public-news-card__image--placeholder" aria-hidden="true">
                  <i className="bi bi-newspaper" />
                </div>
              )}
              <div className="public-news-detail__intro">
                <div className="public-news-card__meta">
                  {publishedDate ? <span>{publishedDate}</span> : null}
                  {article.isFeatured ? <span>Wyróżnione</span> : null}
                </div>
                <h1>{article.title}</h1>
                {articleText?.lead ? <p>{articleText.lead}</p> : null}
              </div>
            </div>
            {articleText?.rest ? (
              <div className="public-news-detail__content">
                <p>{articleText.rest}</p>
              </div>
            ) : null}
          </article>
        ) : null}
      </div>
    </div>
  );
}
