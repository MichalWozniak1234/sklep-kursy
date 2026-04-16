export interface OrderItem {
  id: number;
  orderId: number;
  orderNumber: string;
  courseEditionId: number;
  courseCode: string;
  courseTitle: string;
  semesterName: string;
  mainLecturerFullName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  enrollmentCount: number;
}

export interface CreateOrderItemRequest {
  orderId: number;
  courseEditionId: number;
  quantity: number;
}

export interface UpdateOrderItemRequest extends CreateOrderItemRequest {
  id: number;
}
