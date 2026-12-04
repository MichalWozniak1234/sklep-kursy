import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { buyerStatusOptions } from "@/features/buyers/types/buyerForm";

interface BuyerFiltersProps {
  city: string;
  isCreateDisabled?: boolean;
  onCityChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  searchText: string;
  status: string;
}

export default function BuyerFilters({
  city,
  isCreateDisabled = false,
  onCityChange,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onStatusChange,
  searchText,
  status,
}: BuyerFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-lecturers">
        <Input
          containerClassName="field-wide"
          id="buyerSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: imię, nazwisko, login, e-mail"
          value={searchText}
        />

        <Select
          id="buyerStatus"
          label="Status"
          onValueChange={onStatusChange}
          value={status}
        >
          <option value="">Wszystkie</option>
          {buyerStatusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Input
          id="buyerCity"
          label="Miasto"
          onValueChange={onCityChange}
          placeholder="np. Warszawa"
          value={city}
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
