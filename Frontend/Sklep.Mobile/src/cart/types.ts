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

/** Mismatch between a stored cart line and the current state of the course in the API. */
export type CartItemIssue =
  | { kind: 'unavailable' }
  | { kind: 'owned' }
  | { kind: 'price-changed'; previousPrice: number };
