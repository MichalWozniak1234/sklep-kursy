export interface DeliveryMode {
  id: number;
  name: string;
}

export interface CreateDeliveryModeRequest {
  name: string;
}

export interface UpdateDeliveryModeRequest extends CreateDeliveryModeRequest {
  id: number;
}
