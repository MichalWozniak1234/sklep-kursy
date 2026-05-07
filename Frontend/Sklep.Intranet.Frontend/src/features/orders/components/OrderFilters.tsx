import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import EnrollmentBuyerFilterModal from "@/features/enrollments/components/EnrollmentBuyerFilterModal";
import { orderStatusOptions } from "@/features/orders/types/orderForm";

interface OrderFiltersProps {
  buyerId: string;
  buyers: BuyerPickerItem[];
  isCreateDisabled?: boolean;
  onBuyerIdChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  searchText: string;
  status: string;
}

export default function OrderFilters({
  buyerId,
  buyers,
  isCreateDisabled = false,
  onBuyerIdChange,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onStatusChange,
  searchText,
  status,
}: OrderFiltersProps) {
  const [isBuyerModalOpen, setIsBuyerModalOpen] = useState(false);
  const selectedBuyer = buyers.find((buyer) => String(buyer.id) === buyerId) ?? null;

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-subjects">
          <Input
            containerClassName="field-wide"
            id="orderSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Numer zamówienia, kupujący, email..."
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

          <div className="field">
            <label htmlFor="orderBuyerTrigger">Kupujący</label>
            <button
              className="field-trigger-button"
              id="orderBuyerTrigger"
              onClick={() => setIsBuyerModalOpen(true)}
              type="button"
            >
              {selectedBuyer ? selectedBuyer.fullName : "Wszyscy"}
            </button>
          </div>
        </div>

        <div className="actions-row filters-actions-row">
          <Button onClick={onCreate} disabled={isCreateDisabled}>
            Dodaj
          </Button>
          <div className="filters-actions-group">
            <Button onClick={onRefresh}>Odśwież</Button>
          </div>
        </div>
      </div>

      <EnrollmentBuyerFilterModal
        buyers={buyers}
        isOpen={isBuyerModalOpen}
        onClose={() => setIsBuyerModalOpen(false)}
        onSelectBuyerId={onBuyerIdChange}
        selectedBuyerId={buyerId}
      />
    </>
  );
}

