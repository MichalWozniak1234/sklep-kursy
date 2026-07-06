import { apiClient } from "@/api/axios";
import type {
  CreateWorkerPortalAccountResult,
  CreateWorkerRequest,
  Worker,
  WorkerListItem,
  UpdateWorkerRequest,
} from "@/features/workers/types/worker";
import type { WorkerPickerItem } from "@/features/workers/types/workerPicker";

export const workerApi = {
  async getWorkerList(): Promise<WorkerListItem[]> {
    const response = await apiClient.get<WorkerListItem[]>("/workers");
    return response.data;
  },

  async getWorkerPickerItems(): Promise<WorkerPickerItem[]> {
    const response = await apiClient.get<WorkerPickerItem[]>("/workers/picker");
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
