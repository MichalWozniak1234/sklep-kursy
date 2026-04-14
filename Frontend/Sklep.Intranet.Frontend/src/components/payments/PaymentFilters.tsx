import type { Buyer } from "../../types/buyer";
import type { Order } from "../../types/order";

interface PaymentFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  orderId: string;
  onOrderIdChange: (value: string) => void;
  buyerId: string;
  onBuyerIdChange: (value: string) => void;
  orders: Order[];
  buyers: Buyer[];
  onRefresh: () => void;
}

const paymentStatusOptions = [
  { value: "0", label: "Oczekujaca" },
  { value: "1", label: "Oplacona" },
  { value: "2", label: "Nieudana" },
  { value: "3", label: "Zwrocona" },
  { value: "4", label: "Anulowana" },
];

export default function PaymentFilters({
  searchText,
  onSearchTextChange,
  status,
  onStatusChange,
  orderId,
  onOrderIdChange,
  buyerId,
  onBuyerIdChange,
  orders,
  buyers,
  onRefresh,
}: PaymentFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <div className="field field-wide">
          <label htmlFor="paymentSearchText">Wyszukiwanie</label>
          <input
            id="paymentSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Numer zamowienia, kupujacy, provider, referencja..."
          />
        </div>

        <div className="field">
          <label htmlFor="paymentStatus">Status</label>
          <select id="paymentStatus" value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="">Wszystkie</option>
            {paymentStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="paymentOrderId">Zamowienie</label>
          <select id="paymentOrderId" value={orderId} onChange={(event) => onOrderIdChange(event.target.value)}>
            <option value="">Wszystkie</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.orderNumber}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="paymentBuyerId">Kupujacy</label>
          <select id="paymentBuyerId" value={buyerId} onChange={(event) => onBuyerIdChange(event.target.value)}>
            <option value="">Wszyscy</option>
            {buyers.map((buyer) => (
              <option key={buyer.id} value={buyer.id}>
                {buyer.fullName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="actions-row actions-row-end">
        <button className="btn btn-primary" onClick={onRefresh}>
          Filtruj
        </button>
      </div>
    </div>
  );
}
