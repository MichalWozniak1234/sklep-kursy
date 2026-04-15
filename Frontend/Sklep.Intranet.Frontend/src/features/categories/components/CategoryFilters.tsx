import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

interface CategoryFiltersProps {
  letters: string[];
  isCreateDisabled?: boolean;
  nameLength: string;
  onCreate: () => void;
  onNameLengthChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStartsWithChange: (value: string) => void;
  searchText: string;
  startsWith: string;
}

export default function CategoryFilters({
  letters,
  isCreateDisabled = false,
  nameLength,
  onCreate,
  onNameLengthChange,
  onRefresh,
  onSearchTextChange,
  onStartsWithChange,
  searchText,
  startsWith,
}: CategoryFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-categories">
        <Input
          containerClassName="field-wide"
          id="categorySearchText"
          label="Nazwa kategorii"
          onValueChange={onSearchTextChange}
          placeholder="Szukaj po nazwie..."
          value={searchText}
        />

        <Select
          id="categoryStartsWith"
          label="Pierwsza litera"
          onValueChange={onStartsWithChange}
          value={startsWith}
        >
          <option value="">Dowolna</option>
          {letters.map((letter) => (
            <option key={letter} value={letter}>
              {letter}
            </option>
          ))}
        </Select>

        <Select
          id="categoryNameLength"
          label="Dlugosc nazwy"
          onValueChange={onNameLengthChange}
          value={nameLength}
        >
          <option value="all">Wszystkie</option>
          <option value="short">Krotkie do 8 znakow</option>
          <option value="long">Dluzsze niz 8 znakow</option>
        </Select>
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
