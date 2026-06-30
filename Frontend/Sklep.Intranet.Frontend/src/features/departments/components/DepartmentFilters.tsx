import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface DepartmentFiltersProps {
  isCreateDisabled?: boolean;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function DepartmentFilters({
  isCreateDisabled = false,
  onCreate,
  onRefresh,
  onSearchTextChange,
  searchText,
}: DepartmentFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="departmentSearch"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Nazwa lub kod dzialu..."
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
