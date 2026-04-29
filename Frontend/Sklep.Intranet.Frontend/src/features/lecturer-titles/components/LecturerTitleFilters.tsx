import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface LecturerTitleFiltersProps {
  isCreateDisabled?: boolean;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function LecturerTitleFilters({
  isCreateDisabled = false,
  onCreate,
  onRefresh,
  onSearchTextChange,
  searchText,
}: LecturerTitleFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid">
        <Input
          containerClassName="field-wide"
          id="lecturerTitleSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Nazwa tytulu..."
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
