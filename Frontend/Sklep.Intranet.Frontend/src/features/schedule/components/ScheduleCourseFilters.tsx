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
  onShowOnlyUnscheduledChange: (value: boolean) => void;
  selectedDeliveryModeId: string;
  searchText: string;
  showOnlyUnscheduled: boolean;
}

export default function ScheduleCourseFilters({
  deliveryModes,
  isRefreshDisabled = false,
  onDeliveryModeChange,
  onRefresh,
  onSearchTextChange,
  onShowOnlyUnscheduledChange,
  selectedDeliveryModeId,
  searchText,
  showOnlyUnscheduled,
}: ScheduleCourseFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="scheduleCourseSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Kod, przedmiot (min. 3 znaki)..."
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
          <label className="checkbox-field schedule-course-unscheduled-filter">
            <input
              checked={showOnlyUnscheduled}
              onChange={(event) => onShowOnlyUnscheduledChange(event.target.checked)}
              type="checkbox"
            />
            <span>Pokaz nie ułożone</span>
          </label>
        </div>
      </div>
    </div>
  );
}
