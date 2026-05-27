export type CartItem = {
  courseId: number;
  title: string;
  price: number;
  categoryName: string;
  imageUrl?: string | null;
  durationMinutes?: number | null;
};

export type CartSummary = {
  items: CartItem[];
  totalPrice: number;
  totalItems: number;
};
