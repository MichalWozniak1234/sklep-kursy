import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

interface StudentGroupFiltersProps {
  activeFilter: string;
  isCreateDisabled: boolean;
  onActiveFilterChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function StudentGroupFilters({
  activeFilter,
  isCreateDisabled,
  onActiveFilterChange,
  onCreate,
  onRefresh,
  onSearchTextChange,
  searchText,
}: StudentGroupFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid">
        <Input
          containerClassName="field-wide"
          id="studentGroupSearch"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
            placeholder="Od 3 znaków: kod lub nazwa grupy"
          value={searchText}
        />
        <Select
          id="studentGroupActiveFilter"
          label="Status"
          onValueChange={onActiveFilterChange}
          value={activeFilter}
        >
          <option value="">Wszystkie</option>
          <option value="true">Aktywne</option>
          <option value="false">Nieaktywne</option>
        </Select>
      </div>

      <div className="actions-row filters-actions-row">
        <Button onClick={onCreate} disabled={isCreateDisabled}>
          Dodaj
        </Button>
        <div className="filters-actions-group">
          <Button onClick={onRefresh} disabled={isCreateDisabled}>
            Odswiez
          </Button>
        </div>
      </div>
    </div>
  );
}
