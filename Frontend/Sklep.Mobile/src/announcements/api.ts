import { apiRequest } from '@/api';

export type PortalUserAnnouncement = {
  id: number;
  title: string;
  body: string;
  imageUrl: string | null;
  publishedAtUtc: string | null;
  targetAudience: number;
  targetAudienceLabel: string;
  authorName: string;
  readAtUtc: string | null;
  isRead: boolean;
};

export type PortalUserAnnouncementPagedResult = {
  items: PortalUserAnnouncement[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  unreadCount: number;
};

export function getMyAnnouncements(
  token: string,
  query: { page?: number; pageSize?: number } = {},
) {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 20;
  return apiRequest<PortalUserAnnouncementPagedResult>(
    `/portal/my-announcements?page=${page}&pageSize=${pageSize}`,
    { token },
  );
}

export function getMyAnnouncement(token: string, id: number) {
  return apiRequest<PortalUserAnnouncement>(`/portal/my-announcements/${id}`, { token });
}

export function markAnnouncementRead(token: string, id: number) {
  return apiRequest<void>(`/portal/my-announcements/${id}/read`, { method: 'POST', token });
}
