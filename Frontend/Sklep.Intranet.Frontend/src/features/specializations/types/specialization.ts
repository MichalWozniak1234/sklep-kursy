export interface Specialization {
  id: number;
  name: string;
}

export interface CreateSpecializationRequest {
  name: string;
}

export interface UpdateSpecializationRequest extends CreateSpecializationRequest {
  id: number;
}
