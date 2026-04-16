import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { LecturerSortKey } from "@/features/lecturers/types/lecturerForm";

interface LecturerFiltersProps {
  firstNameText: string;
  isCreateDisabled?: boolean;
  lastNameText: string;
  onCreate: () => void;
  onFirstNameTextChange: (value: string) => void;
  onLastNameTextChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onSortModeChange: (value: LecturerSortKey) => void;
  searchText: string;
  sortMode: LecturerSortKey;
}

export default function LecturerFilters({
  firstNameText,
  isCreateDisabled = false,
  lastNameText,
  onCreate,
  onFirstNameTextChange,
  onLastNameTextChange,
  onRefresh,
  onSearchTextChange,
  onSortModeChange,
  searchText,
  sortMode,
}: LecturerFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-lecturers">
        <Input
          containerClassName="field-wide"
          id="lecturerSearchText"
          label="Wyszukiwanie ogolne"
          onValueChange={onSearchTextChange}
          placeholder="Imię i nazwisko..."
          value={searchText}
        />

        <Input
          id="lecturerFirstNameText"
          label="Imię"
          onValueChange={onFirstNameTextChange}
          placeholder="np. Jan"
          value={firstNameText}
        />

        <Input
          id="lecturerLastNameText"
          label="Nazwisko"
          onValueChange={onLastNameTextChange}
          placeholder="np. Kowalski"
          value={lastNameText}
        />

        <Select
          id="lecturerSortMode"
          label="Sortowanie"
          onValueChange={(value) => onSortModeChange(value as LecturerSortKey)}
          value={sortMode}
        >
          <option value="id">Id</option>
          <option value="fullName">Pelne imie i nazwisko</option>
          <option value="firstName">Imię</option>
          <option value="lastName">Nazwisko</option>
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
