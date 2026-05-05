import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface SystemParameterFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  onRefresh: () => void;
}

export default function SystemParameterFilters({
  searchText,
  onSearchTextChange,
  onRefresh,
}: SystemParameterFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="systemParameterSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Klucz, nazwa albo wartosc..."
          value={searchText}
        />
      </div>

      <div className="actions-row filters-actions-row">
        <div className="filters-actions-group">
          <Button onClick={onRefresh}>Odswiez</Button>
        </div>
      </div>
    </div>
  );
}
