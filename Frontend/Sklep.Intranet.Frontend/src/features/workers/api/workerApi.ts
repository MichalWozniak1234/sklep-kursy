import { apiClient } from "@/api/axios";
import type {
  CreateWorkerPortalAccountResult,
  CreateWorkerRequest,
  Worker,
  WorkerListItem,
  UpdateWorkerRequest,
} from "@/features/workers/types/worker";
import type { WorkerSortKey } from "@/features/workers/types/workerForm";
import type { WorkerPickerItem } from "@/features/workers/types/workerPicker";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface WorkerListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  firstName?: string;
  lastName?: string;
  departmentId?: number;
  sortKey?: WorkerSortKey;
  sortDirection?: SortDirection;
}

export const workerApi = {
  async getWorkerList(query: WorkerListQuery = {}): Promise<PagedResult<WorkerListItem>> {
    const response = await apiClient.get<PagedResult<WorkerListItem>>("/workers", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        firstName: query.firstName || undefined,
        lastName: query.lastName || undefined,
        departmentId: query.departmentId,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getWorkerPickerItems(
    query: { page?: number; pageSize?: number; search?: string } = {}
  ): Promise<PagedResult<WorkerPickerItem>> {
    const response = await apiClient.get<PagedResult<WorkerPickerItem>>("/workers/picker", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
      },
    });
    return response.data;
  },

  async getWorkerFormById(workerId: number): Promise<Worker> {
    const response = await apiClient.get<Worker>(`/workers/${workerId}`);
    return response.data;
  },

  async createWorker(request: CreateWorkerRequest): Promise<Worker> {
    const response = await apiClient.post<Worker>("/workers", request);
    return response.data;
  },

  async updateWorker(request: UpdateWorkerRequest): Promise<Worker> {
    const response = await apiClient.put<Worker>(`/workers/${request.id}`, request);
    return response.data;
  },

  async deleteWorker(workerId: number): Promise<void> {
    await apiClient.delete(`/workers/${workerId}`);
  },

  async createPortalAccount(workerId: number): Promise<CreateWorkerPortalAccountResult> {
    const response = await apiClient.post<CreateWorkerPortalAccountResult>(
      `/workers/${workerId}/create-portal-account`
    );
    return response.data;
  },

  async updatePortalFunctions(
    workerId: number,
    portalFunctionIds: number[]
  ): Promise<Worker> {
    const response = await apiClient.put<Worker>(`/workers/${workerId}/portal-functions`, {
      portalFunctionIds,
    });
    return response.data;
  },
};
