import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface JobPositionFiltersProps {
  isCreateDisabled?: boolean;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function JobPositionFilters({
  isCreateDisabled = false,
  onCreate,
  onRefresh,
  onSearchTextChange,
  searchText,
}: JobPositionFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="jobPositionSearch"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Nazwa lub kod funkcji..."
          value={searchText}
        />
      </div>

      <div className="actions-row filters-actions-row">
        <Button onClick={onCreate} disabled={isCreateDisabled}>
          Dodaj
        </Button>
        <div className="filters-actions-group">
          <Button onClick={onRefresh}>Odswiez</Button>
        </div>
      </div>
    </div>
  );
}
