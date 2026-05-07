export interface OrderItem {
  id: number;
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

export interface Order {
  id: number;
  orderNumber: string;
  userId: string;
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

export interface OrderListItem {
  id: number;
  orderNumber: string;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  status: number;
  statusLabel: string;
  currency: string;
  totalAmount: number;
  orderedAt: string;
  itemCount: number;
}

export interface OrderItemRequest {
  courseId: number;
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
  forceEdit: boolean;
}
