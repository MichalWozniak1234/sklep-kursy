import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Buyer } from "@/features/buyers/types/buyer";
import type { Order } from "@/features/orders/types/order";
import { paymentStatusOptions } from "@/features/payments/types/paymentForm";

interface PaymentFiltersProps {
  buyerId: string;
  buyers: Buyer[];
  onBuyerIdChange: (value: string) => void;
  onOrderIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  orderId: string;
  orders: Order[];
  searchText: string;
  status: string;
}

export default function PaymentFilters({
  buyerId,
  buyers,
  onBuyerIdChange,
  onOrderIdChange,
  onRefresh,
  onSearchTextChange,
  onStatusChange,
  orderId,
  orders,
  searchText,
  status,
}: PaymentFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <Input
          containerClassName="field-wide"
          id="paymentSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Numer zamowienia, kupujacy, provider, referencja..."
          value={searchText}
        />

        <Select
          id="paymentStatus"
          label="Status"
          onValueChange={onStatusChange}
          value={status}
        >
          <option value="">Wszystkie</option>
          {paymentStatusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          id="paymentOrderId"
          label="Zamowienie"
          onValueChange={onOrderIdChange}
          value={orderId}
        >
          <option value="">Wszystkie</option>
          {orders.map((order) => (
            <option key={order.id} value={order.id}>
              {order.orderNumber}
            </option>
          ))}
        </Select>

        <Select
          id="paymentBuyerId"
          label="Kupujacy"
          onValueChange={onBuyerIdChange}
          value={buyerId}
        >
          <option value="">Wszyscy</option>
          {buyers.map((buyer) => (
            <option key={buyer.id} value={buyer.id}>
              {buyer.fullName}
            </option>
          ))}
        </Select>
      </div>

      <div className="actions-row actions-row-end">
        <Button onClick={onRefresh}>Odswiez</Button>
      </div>
    </div>
  );
}
