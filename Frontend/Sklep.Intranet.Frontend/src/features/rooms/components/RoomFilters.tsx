import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface RoomFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  isNormalizeDisabled?: boolean;
  onNormalizeSortOrder?: () => void;
  onSearchTextChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
}

export default function RoomFilters({
  searchText,
  isCreateDisabled = false,
  isNormalizeDisabled = false,
  onNormalizeSortOrder,
  onSearchTextChange,
  onCreate,
  onRefresh,
}: RoomFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="roomSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: nazwa sali"
          value={searchText}
        />
      </div>

      <div className="actions-row filters-actions-row">
        <Button onClick={onCreate} disabled={isCreateDisabled}>
          Dodaj
        </Button>
        <div className="filters-actions-group">
          {onNormalizeSortOrder ? (
            <Button variant="secondary" disabled={isNormalizeDisabled} onClick={onNormalizeSortOrder}>
              Przelicz kolejnosc wszystkich sal (10, 20, 30...)
            </Button>
          ) : null}
          <Button onClick={onRefresh}>Odśwież</Button>
        </div>
      </div>
    </div>
  );
}
