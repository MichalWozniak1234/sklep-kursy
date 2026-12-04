import { apiClient } from "@/api/axios";
import type { PortalFunction } from "@/features/portal-functions/types/portalFunction";

export const portalFunctionApi = {
  async getAll(): Promise<PortalFunction[]> {
    const response = await apiClient.get<PortalFunction[]>("/portal-functions");
    return response.data;
  },
};
