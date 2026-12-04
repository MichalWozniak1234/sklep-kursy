import { useCallback, useEffect, useRef, useState } from "react";
import {
  portalContentApi,
  PUBLISHED_NEWS_PAGE_SIZE,
} from "@/features/portal-content/api/portalContentApi";
import type { PortalPublishedNewsArticle } from "@/features/portal-content/types/portalContent";
import { getNewsHref, isExternalNewsHref } from "@/features/portal-content/utils/newsLinks";

function formatNewsDate(value: string | null) {
  if (!value) {
    return "Brak daty publikacji";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export default function PublicNewsPage() {
  const [articles, setArticles] = useState<PortalPublishedNewsArticle[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const loadingMoreRef = useRef(false);
  const pageRef = useRef(1);
  const totalPagesRef = useRef(0);

  pageRef.current = page;
  totalPagesRef.current = totalPages;

  const featuredArticle = articles.find((article) => article.isFeatured) ?? articles[0] ?? null;
  const remainingArticles = featuredArticle
    ? articles.filter((article) => article.id !== featuredArticle.id)
    : articles;
  const featuredHref = featuredArticle ? getNewsHref(featuredArticle) : "";
  const isFeaturedExternal = isExternalNewsHref(featuredHref);
  const hasMore = totalPages > 0 && page < totalPages;

  const loadPage = useCallback(async (nextPage: number, mode: "initial" | "more") => {
    if (mode === "more") {
      if (loadingMoreRef.current || nextPage > totalPagesRef.current) {
        return;
      }
      loadingMoreRef.current = true;
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const result = await portalContentApi.getPublishedNewsArticles({
        page: nextPage,
        pageSize: PUBLISHED_NEWS_PAGE_SIZE,
      });

      setArticles((current) => {
        if (mode === "initial") {
          return result.items;
        }

        const seen = new Set(current.map((item) => item.id));
        const appended = result.items.filter((item) => !seen.has(item.id));
        return [...current, ...appended];
      });
      setPage(result.page);
      setTotalPages(result.totalPages);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Nie udało się załadować aktualności.",
      );
    } finally {
      loadingMoreRef.current = false;
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void loadPage(1, "initial");
  }, [loadPage]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }
        void loadPage(pageRef.current + 1, "more");
      },
      { root: null, rootMargin: "240px 0px", threshold: 0 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadPage, articles.length]);

  return (
    <div className="page-layout public-news-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Aktualności</span>
      </nav>

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Aktualności</h1>
          <p className="home-section-subtitle">
            Wszystkie opublikowane informacje i ogłoszenia uczelni.
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        {error && articles.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie aktualności...</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak aktualności</p>
            <p className="home-section-subtitle">
              Tutaj pojawią się opublikowane aktualności.
            </p>
          </div>
        ) : featuredArticle ? (
          <div className="public-news-board">
            <a
              className="public-news-featured"
              href={featuredHref}
              rel={isFeaturedExternal ? "noreferrer" : undefined}
              target={isFeaturedExternal ? "_blank" : undefined}
            >
              {featuredArticle.imageUrl ? (
                <img
                  alt=""
                  className={`public-news-featured__image is-${featuredArticle.imageOrientation ?? "horizontal"}`}
                  src={featuredArticle.imageUrl}
                />
              ) : (
                <div className="public-news-featured__image public-news-card__image--placeholder" aria-hidden="true">
                  <i className="bi bi-newspaper" />
                </div>
              )}
              <div className="public-news-featured__content">
                <div className="public-news-card__meta">
                  <span>{formatNewsDate(featuredArticle.publishedAtUtc)}</span>
                  {featuredArticle.isFeatured ? <span>Wyróżnione</span> : null}
                </div>
                <h2>{featuredArticle.title}</h2>
                <p className="public-news-card__summary">{featuredArticle.summary}</p>
              </div>
            </a>

            {remainingArticles.map((article) => {
              const href = getNewsHref(article);
              const isExternal = isExternalNewsHref(href);

              return (
                <a
                  className="public-news-card"
                  href={href}
                  key={article.id}
                  rel={isExternal ? "noreferrer" : undefined}
                  target={isExternal ? "_blank" : undefined}
                >
                  {article.imageUrl ? (
                    <img
                      alt=""
                      className={`public-news-card__image is-${article.imageOrientation ?? "horizontal"}`}
                      src={article.imageUrl}
                    />
                  ) : (
                    <div className="public-news-card__image public-news-card__image--placeholder" aria-hidden="true">
                      <i className="bi bi-newspaper" />
                    </div>
                  )}
                  <div className="public-news-card__content">
                    <div className="public-news-card__meta">
                      <span>{formatNewsDate(article.publishedAtUtc)}</span>
                    </div>
                    <h2>{article.title}</h2>
                  </div>
                </a>
              );
            })}

            {hasMore ? <div aria-hidden="true" ref={loadMoreRef} style={{ height: 1 }} /> : null}
            {isLoadingMore ? (
              <p className="home-section-subtitle" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
                Ładowanie kolejnych aktualności...
              </p>
            ) : null}
            {error ? (
              <p className="home-section-subtitle" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
                {error}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
