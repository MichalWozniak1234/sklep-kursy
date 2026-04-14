import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Buyer } from "@/features/buyers/types/buyer";
import { orderStatusOptions } from "@/features/orders/types/orderForm";

interface OrderFiltersProps {
  buyerId: string;
  buyers: Buyer[];
  onBuyerIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  searchText: string;
  status: string;
}

export default function OrderFilters({
  buyerId,
  buyers,
  onBuyerIdChange,
  onRefresh,
  onSearchTextChange,
  onStatusChange,
  searchText,
  status,
}: OrderFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <Input
          containerClassName="field-wide"
          id="orderSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Numer zamowienia, kupujacy, email..."
          value={searchText}
        />

        <Select
          id="orderStatus"
          label="Status"
          onValueChange={onStatusChange}
          value={status}
        >
          <option value="">Wszystkie</option>
          {orderStatusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          id="orderBuyer"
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
