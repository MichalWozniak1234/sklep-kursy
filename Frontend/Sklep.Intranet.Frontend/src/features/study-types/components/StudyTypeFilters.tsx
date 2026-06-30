import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface StudyTypeFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
}

export default function StudyTypeFilters({
  searchText,
  isCreateDisabled = false,
  onSearchTextChange,
  onCreate,
  onRefresh,
}: StudyTypeFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="studyTypeSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Nazwa rodzaju..."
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
