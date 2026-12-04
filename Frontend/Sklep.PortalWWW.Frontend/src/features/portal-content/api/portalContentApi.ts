import { apiClient } from "@/api/axios";
import type { PagedResult } from "@/types/paging";
import type {
  CreatePortalAnnouncementRequest,
  CreatePortalNewsArticleRequest,
  PortalAnnouncement,
  PortalDashboardContent,
  PortalNewsArticle,
  PortalPublishedNewsArticle,
  PortalUserAnnouncement,
  PortalUserAnnouncementPagedResult,
  UpdatePortalAnnouncementRequest,
  UpdatePortalNewsArticleRequest,
} from "@/features/portal-content/types/portalContent";

export const ANNOUNCEMENT_PAGE_SIZE = 20;
export const PUBLISHED_NEWS_PAGE_SIZE = 40;

export const portalContentApi = {
  async getDashboardContent(): Promise<PortalDashboardContent> {
    const response = await apiClient.get<PortalDashboardContent>("/portal/dashboard-content");
    return response.data;
  },

  async getAnnouncements(query: {
    page?: number;
    pageSize?: number;
  } = {}): Promise<PagedResult<PortalAnnouncement>> {
    const response = await apiClient.get<PagedResult<PortalAnnouncement>>("/portal/announcements", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? ANNOUNCEMENT_PAGE_SIZE,
      },
    });
    return response.data;
  },

  async getAnnouncement(id: number): Promise<PortalAnnouncement> {
    const response = await apiClient.get<PortalAnnouncement>(`/portal/announcements/${id}`);
    return response.data;
  },

  async getMyAnnouncements(query: {
    page?: number;
    pageSize?: number;
  } = {}): Promise<PortalUserAnnouncementPagedResult> {
    const response = await apiClient.get<PortalUserAnnouncementPagedResult>(
      "/portal/my-announcements",
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? ANNOUNCEMENT_PAGE_SIZE,
        },
      },
    );
    return response.data;
  },

  async getMyAnnouncement(id: number): Promise<PortalUserAnnouncement> {
    const response = await apiClient.get<PortalUserAnnouncement>(`/portal/my-announcements/${id}`);
    return response.data;
  },

  async markMyAnnouncementAsRead(id: number): Promise<void> {
    await apiClient.post(`/portal/my-announcements/${id}/read`);
  },

  async createAnnouncement(request: CreatePortalAnnouncementRequest): Promise<PortalAnnouncement> {
    const response = await apiClient.post<PortalAnnouncement>("/portal/announcements", request);
    return response.data;
  },

  async updateAnnouncement(request: UpdatePortalAnnouncementRequest): Promise<PortalAnnouncement> {
    const response = await apiClient.put<PortalAnnouncement>(
      `/portal/announcements/${request.id}`,
      request,
    );
    return response.data;
  },

  async deleteAnnouncement(id: number): Promise<void> {
    await apiClient.delete(`/portal/announcements/${id}`);
  },

  async getNewsArticles(): Promise<PortalNewsArticle[]> {
    const response = await apiClient.get<PortalNewsArticle[]>("/portal/news");
    return response.data;
  },

  async getPublishedNewsArticles(query: {
    page?: number;
    pageSize?: number;
  } = {}): Promise<PagedResult<PortalPublishedNewsArticle>> {
    const response = await apiClient.get<PagedResult<PortalPublishedNewsArticle>>(
      "/portal/published-news",
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? PUBLISHED_NEWS_PAGE_SIZE,
        },
      },
    );
    return response.data;
  },

  async getPublishedNewsArticle(id: number): Promise<PortalPublishedNewsArticle> {
    const response = await apiClient.get<PortalPublishedNewsArticle>(`/portal/published-news/${id}`);
    return response.data;
  },

  async uploadNewsImage(file: File): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<{ imageUrl: string }>("/portal/news/image", formData);
    return response.data;
  },

  async createNewsArticle(request: CreatePortalNewsArticleRequest): Promise<PortalNewsArticle> {
    const response = await apiClient.post<PortalNewsArticle>("/portal/news", request);
    return response.data;
  },

  async updateNewsArticle(request: UpdatePortalNewsArticleRequest): Promise<PortalNewsArticle> {
    const response = await apiClient.put<PortalNewsArticle>(`/portal/news/${request.id}`, request);
    return response.data;
  },

  async deleteNewsArticle(id: number): Promise<void> {
    await apiClient.delete(`/portal/news/${id}`);
  },
};
