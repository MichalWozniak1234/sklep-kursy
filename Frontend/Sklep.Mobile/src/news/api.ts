import { apiRequest } from '@/api';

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

export function getPublishedNews() {
  return apiRequest<PortalPublishedNewsArticle[]>('/portal/published-news');
}

export function getPublishedNewsArticle(id: number) {
  return apiRequest<PortalPublishedNewsArticle>(`/portal/published-news/${id}`);
}
