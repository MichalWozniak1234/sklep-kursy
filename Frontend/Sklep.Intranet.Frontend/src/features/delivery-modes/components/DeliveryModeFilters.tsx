import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface DeliveryModeFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
}

export default function DeliveryModeFilters({
  searchText,
  isCreateDisabled = false,
  onSearchTextChange,
  onCreate,
  onRefresh,
}: DeliveryModeFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="deliveryModeSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Nazwa trybu realizacji..."
          value={searchText}
        />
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
  );
}
