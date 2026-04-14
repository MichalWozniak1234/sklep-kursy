import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { buyerStatusOptions } from "@/features/buyers/types/buyerForm";

interface BuyerFiltersProps {
  city: string;
  onCityChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  searchText: string;
  status: string;
}

export default function BuyerFilters({
  city,
  onCityChange,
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
          placeholder="Imie, nazwisko, email, login..."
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

      <div className="actions-row actions-row-end">
        <Button onClick={onRefresh}>Odswiez</Button>
      </div>
    </div>
  );
}
