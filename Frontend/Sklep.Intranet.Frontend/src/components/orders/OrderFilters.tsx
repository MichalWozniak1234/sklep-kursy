import type { Buyer } from "../../types/buyer";

interface OrderFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  buyerId: string;
  onBuyerIdChange: (value: string) => void;
  buyers: Buyer[];
  onRefresh: () => void;
}

export default function OrderFilters({
  searchText,
  onSearchTextChange,
  status,
  onStatusChange,
  buyerId,
  onBuyerIdChange,
  buyers,
  onRefresh,
}: OrderFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <div className="field field-wide">
          <label htmlFor="orderSearchText">Wyszukiwanie</label>
          <input
            id="orderSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Numer zamowienia, kupujacy, email..."
          />
        </div>

        <div className="field">
          <label htmlFor="orderStatus">Status</label>
          <select id="orderStatus" value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="">Wszystkie</option>
            <option value="0">Draft</option>
            <option value="1">PendingPayment</option>
            <option value="2">Paid</option>
            <option value="3">Cancelled</option>
            <option value="4">Refunded</option>
            <option value="5">Completed</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="orderBuyer">Kupujacy</label>
          <select id="orderBuyer" value={buyerId} onChange={(event) => onBuyerIdChange(event.target.value)}>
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
          Odswiez
        </button>
      </div>
    </div>
  );
}
