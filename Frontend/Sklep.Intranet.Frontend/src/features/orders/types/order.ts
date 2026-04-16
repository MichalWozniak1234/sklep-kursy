export interface OrderItem {
  id: number;
  courseEditionId: number;
  courseCode: string;
  courseTitle: string;
  semesterName: string;
  mainLecturerFullName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  status: number;
  statusLabel: string;
  currency: string;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  orderedAt: string;
  paidAt: string | null;
  paymentCount: number;
  items: OrderItem[];
}

export interface OrderItemRequest {
  courseEditionId: number;
  quantity: number;
}

export interface CreateOrderRequest {
  buyerProfileId: number;
  status: number;
  currency: string;
  discountAmount: number;
  orderedAt: string;
  paidAt: string | null;
  items: OrderItemRequest[];
}

export interface UpdateOrderRequest extends CreateOrderRequest {
  id: number;
}
