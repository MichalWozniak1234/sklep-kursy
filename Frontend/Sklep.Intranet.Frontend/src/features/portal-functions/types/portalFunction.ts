export interface PortalFunction {
  id: number;
  name: string;
  code: string;
}

export interface WorkerPortalFunction {
  id: number;
  name: string;
  code: string;
}

export interface UpdateWorkerPortalFunctionsRequest {
  portalFunctionIds: number[];
}
