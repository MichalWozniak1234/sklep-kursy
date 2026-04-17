import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { semesterTypeOptions } from "@/features/semesters/types/semester";

interface SemesterFiltersProps {
  isCreateDisabled?: boolean;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onTypeFilterChange: (value: string) => void;
  searchText: string;
  typeFilter: string;
}

export default function SemesterFilters({
  isCreateDisabled = false,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onTypeFilterChange,
  searchText,
  typeFilter,
}: SemesterFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-categories">
        <Input
          containerClassName="field-wide"
          id="semesterSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Nazwa semestru lub rok akademicki..."
          value={searchText}
        />

        <Select
          id="semesterTypeFilter"
          label="Typ"
          onValueChange={onTypeFilterChange}
          value={typeFilter}
        >
          <option value="">Wszystkie</option>
          {semesterTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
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
