import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

interface StudyPlanFiltersProps {
  isCreateDisabled: boolean;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onTypeFilterChange: (value: string) => void;
  searchText: string;
  typeFilter: string;
}

export default function StudyPlanFilters({
  isCreateDisabled,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onTypeFilterChange,
  searchText,
  typeFilter,
}: StudyPlanFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-study-plans">
        <Input
          containerClassName="field-wide"
          id="studyPlanSearch"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: nazwa lub kod"
          value={searchText}
        />
        <Select
          id="studyPlanTypeFilter"
          label="Typ"
          onValueChange={onTypeFilterChange}
          value={typeFilter}
        >
          <option value="">Wszystkie</option>
          <option value="1">Kierunek</option>
          <option value="2">Sklep</option>
        </Select>
      </div>

      <div className="actions-row filters-actions-row">
        <Button disabled={isCreateDisabled} onClick={onCreate} type="button">
          Nowy plan
        </Button>
        <div className="filters-actions-group">
          <Button disabled={isCreateDisabled} onClick={onRefresh} type="button">
            Odśwież
          </Button>
        </div>
      </div>
    </div>
  );
}
