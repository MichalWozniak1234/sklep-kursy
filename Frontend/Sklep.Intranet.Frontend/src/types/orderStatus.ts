export interface UpdateOrderStatusRequest {
  id: number;
  status: number;
  paidAt: string | null;
}
