import { apiRequest } from '@/api';
import type { PagedResult } from '@/courses/types';

export const PUBLISHED_NEWS_PAGE_SIZE = 40;

export type PortalPublishedNewsArticle = {
  id: number;
  title: string;
  summary: string | null;
  body: string | null;
  imageUrl: string | null;
  imageOrientation: string | null;
  linkUrl: string | null;
  isFeatured: boolean;
  publishedAtUtc: string;
  authorName: string | null;
};

export type PortalDashboardNews = {
  id: number;
  title: string;
  summary: string;
  imageUrl: string;
  imageOrientation: string;
  linkUrl: string;
  isFeatured: boolean;
};

export type PortalDashboardContent = {
  announcementCount: number;
  announcements: { id: number; title: string; body: string; imageUrl: string }[];
  news: PortalDashboardNews[];
};

export function getDashboardContent(token: string) {
  return apiRequest<PortalDashboardContent>('/portal/dashboard-content', { token });
}

export function getPublishedNews(
  token: string,
  query: { page?: number; pageSize?: number } = {},
) {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? PUBLISHED_NEWS_PAGE_SIZE;
  return apiRequest<PagedResult<PortalPublishedNewsArticle>>(
    `/portal/published-news?page=${page}&pageSize=${pageSize}`,
    { token },
  );
}

export function getPublishedNewsArticle(token: string, id: number) {
  return apiRequest<PortalPublishedNewsArticle>(`/portal/published-news/${id}`, { token });
}

/** Maps dashboard news cards into the list shape used by Home/NewsRow. */
export function dashboardNewsToArticles(news: PortalDashboardNews[]): PortalPublishedNewsArticle[] {
  return news.map((item) => ({
    id: item.id,
    title: item.title,
    summary: item.summary || null,
    body: null,
    imageUrl: item.imageUrl || null,
    imageOrientation: item.imageOrientation || null,
    linkUrl: item.linkUrl || null,
    isFeatured: item.isFeatured,
    publishedAtUtc: new Date().toISOString(),
    authorName: null,
  }));
}
