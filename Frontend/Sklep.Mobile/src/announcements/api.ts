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

export function getMyAnnouncements(token: string) {
  return apiRequest<PortalUserAnnouncement[]>('/portal/my-announcements', { token });
}

export function markAnnouncementRead(token: string, id: number) {
  return apiRequest<void>(`/portal/my-announcements/${id}/read`, { method: 'POST', token });
}
