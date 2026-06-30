import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";

interface ScheduleCourseFiltersProps {
  deliveryModes: DeliveryMode[];
  isRefreshDisabled?: boolean;
  onDeliveryModeChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  selectedDeliveryModeId: string;
  searchText: string;
}

export default function ScheduleCourseFilters({
  deliveryModes,
  isRefreshDisabled = false,
  onDeliveryModeChange,
  onRefresh,
  onSearchTextChange,
  selectedDeliveryModeId,
  searchText,
}: ScheduleCourseFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="scheduleCourseSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Kod, przedmiot..."
          value={searchText}
        />

        <Select
          id="scheduleCourseDeliveryModeFilter"
          label="Tryb realizacji (widok)"
          onValueChange={onDeliveryModeChange}
          value={selectedDeliveryModeId}
        >
          <option value="">(wszystkie)</option>
          {deliveryModes.map((mode) => (
            <option key={mode.id} value={mode.id}>
              {mode.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="actions-row filters-actions-row">
        <div className="filters-actions-group">
          <Button disabled={isRefreshDisabled} onClick={onRefresh} type="button">
            Odswiez
          </Button>
        </div>
      </div>
    </div>
  );
}
