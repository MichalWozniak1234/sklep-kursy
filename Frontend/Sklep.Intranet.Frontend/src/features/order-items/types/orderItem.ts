export interface OrderItem {
  id: number;
  orderId: number;
  orderNumber: string;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  semesterName: string;
  lecturerFullName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  enrollmentCount: number;
}

export interface CreateOrderItemRequest {
  orderId: number;
  courseId: number;
  quantity: number;
}

export interface UpdateOrderItemRequest extends CreateOrderItemRequest {
  id: number;
}
