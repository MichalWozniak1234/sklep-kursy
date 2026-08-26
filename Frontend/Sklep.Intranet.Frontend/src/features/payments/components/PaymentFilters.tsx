import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import EnrollmentBuyerFilterModal from "@/features/enrollments/components/EnrollmentBuyerFilterModal";
import { paymentStatusOptions } from "@/features/payments/types/paymentForm";

interface PaymentFiltersProps {
  buyerId: string;
  buyers: BuyerPickerItem[];
  onBuyerIdChange: (value: string) => void;
  onExportCsv: () => void;
  onPaidFromChange: (value: string) => void;
  onPaidToChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  paidFrom: string;
  paidTo: string;
  searchText: string;
  status: string;
}

export default function PaymentFilters({
  buyerId,
  buyers,
  onBuyerIdChange,
  onExportCsv,
  onPaidFromChange,
  onPaidToChange,
  onRefresh,
  onSearchTextChange,
  onStatusChange,
  paidFrom,
  paidTo,
  searchText,
  status,
}: PaymentFiltersProps) {
  const [isBuyerModalOpen, setIsBuyerModalOpen] = useState(false);
  const selectedBuyer = buyers.find((buyer) => String(buyer.id) === buyerId) ?? null;

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-subjects">
          <Input
            containerClassName="field-wide"
            id="paymentSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Numer zamówienia, kupujący, faktura, provider..."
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

          <Input
            id="paymentPaidFrom"
            label="Data wpłaty od"
            onValueChange={onPaidFromChange}
            type="date"
            value={paidFrom}
          />

          <Input
            id="paymentPaidTo"
            label="Data wpłaty do"
            onValueChange={onPaidToChange}
            type="date"
            value={paidTo}
          />

          <div className="field">
            <label htmlFor="paymentBuyerIdTrigger">Kupujący</label>
            <button
              className="field-trigger-button"
              id="paymentBuyerIdTrigger"
              onClick={() => setIsBuyerModalOpen(true)}
              type="button"
            >
              {selectedBuyer ? selectedBuyer.fullName : "Wszyscy"}
            </button>
          </div>
        </div>

        <div className="actions-row actions-row-end">
          <Button onClick={onExportCsv} variant="secondary">
            Eksport CSV
          </Button>
          <Button onClick={onRefresh}>Odśwież</Button>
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
