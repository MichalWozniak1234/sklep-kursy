export interface PortalDashboardAnnouncement {
  id: number;
  title: string;
  body: string;
  imageUrl: string;
}

export interface PortalDashboardNews {
  id: number;
  title: string;
  summary: string;
  imageUrl: string;
  imageOrientation: PortalNewsImageOrientation;
  linkUrl: string;
  isFeatured: boolean;
}

export interface PortalDashboardContent {
  announcementCount: number;
  announcements: PortalDashboardAnnouncement[];
  news: PortalDashboardNews[];
}

export interface PortalAnnouncement {
  id: number;
  title: string;
  body: string;
  imageUrl: string;
  isPublished: boolean;
  publishedAtUtc: string | null;
  targetAudience: number;
  targetAudienceLabel: string;
  authorName: string;
}

export interface PortalUserAnnouncement {
  id: number;
  title: string;
  body: string;
  imageUrl: string;
  publishedAtUtc: string | null;
  targetAudience: number;
  targetAudienceLabel: string;
  authorName: string;
  readAtUtc: string | null;
  isRead: boolean;
}

export interface PortalUserAnnouncementPagedResult {
  items: PortalUserAnnouncement[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  unreadCount: number;
}

export interface PortalNewsArticle {
  id: number;
  title: string;
  summary: string;
  body: string;
  imageUrl: string;
  imageOrientation: PortalNewsImageOrientation;
  linkUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  publishedAtUtc: string | null;
  authorName: string;
}

export interface PortalPublishedNewsArticle {
  id: number;
  title: string;
  summary: string;
  body: string;
  imageUrl: string;
  imageOrientation: PortalNewsImageOrientation;
  linkUrl: string;
  isFeatured: boolean;
  publishedAtUtc: string | null;
  authorName: string;
}

export interface CreatePortalAnnouncementRequest {
  title: string;
  body: string;
  imageUrl: string;
  isPublished: boolean;
  targetAudience: number;
}

export interface UpdatePortalAnnouncementRequest extends CreatePortalAnnouncementRequest {
  id: number;
}

export interface CreatePortalNewsArticleRequest {
  title: string;
  summary: string;
  body: string;
  imageUrl: string;
  imageOrientation: PortalNewsImageOrientation;
  linkUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface UpdatePortalNewsArticleRequest extends CreatePortalNewsArticleRequest {
  id: number;
}

export const PORTAL_CONTENT_TARGET_AUDIENCE_OPTIONS = [
  { value: 0, label: "Wszyscy" },
  { value: 1, label: "Pracownicy" },
  { value: 2, label: "Studenci" },
] as const;

export type PortalNewsImageOrientation = "horizontal" | "vertical";

export const PORTAL_NEWS_IMAGE_ORIENTATION_OPTIONS = [
  { value: "horizontal", label: "Poziome" },
  { value: "vertical", label: "Pionowe" },
] as const;
