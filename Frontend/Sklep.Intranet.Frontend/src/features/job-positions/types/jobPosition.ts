export interface JobPosition {
  id: number;
  name: string;
  code: string;
}

export interface CreateJobPositionRequest {
  name: string;
  code: string;
}

export interface UpdateJobPositionRequest extends CreateJobPositionRequest {
  id: number;
}
