import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface ScheduleHolidayFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
}

export default function ScheduleHolidayFilters({
  searchText,
  isCreateDisabled = false,
  onSearchTextChange,
  onCreate,
  onRefresh,
}: ScheduleHolidayFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="scheduleHolidaySearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Nazwa lub data (RRRR-MM-DD)..."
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
