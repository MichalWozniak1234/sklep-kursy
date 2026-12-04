export interface WorkerPortalFunction {
  id: number;
  name: string;
  code: string;
}

export interface Worker {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  contactEmail: string;
  contactPhone: string;
  departmentId: number;
  departmentName: string;
  jobPositionId: number;
  jobPositionName: string;
  status: number;
  statusLabel: string;
  employeeNumber: string;
  notes: string;
  userId: string | null;
  institutionalEmail: string;
  hasPortalAccount: boolean;
  portalFunctions: WorkerPortalFunction[];
  portalFunctionIds: number[];
}

export interface WorkerListItem {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  contactEmail: string;
  contactPhone: string;
  departmentId: number;
  departmentName: string;
  jobPositionId: number;
  jobPositionName: string;
  status: number;
  statusLabel: string;
  institutionalEmail: string;
  hasPortalAccount: boolean;
}

export interface CreateWorkerPortalAccountResult {
  institutionalEmail: string;
  temporaryPassword: string;
  worker: Worker;
}

export interface CreateWorkerRequest {
  firstName: string;
  lastName: string;
  contactEmail: string;
  contactPhone: string;
  departmentId: number;
  jobPositionId: number;
  status: number;
  employeeNumber: string;
  notes: string;
}

export interface UpdateWorkerRequest extends CreateWorkerRequest {
  id: number;
}

export const WORKER_STATUS_OPTIONS = [
  { value: 0, label: "Aktywny" },
  { value: 1, label: "Na urlopie" },
  { value: 2, label: "Zakonczony" },
] as const;
