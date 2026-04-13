export interface Buyer {
  id: number;
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  status: "Nowy" | "Aktywny" | "VIP";
  orderCount: number;
  totalSpent: number;
}
