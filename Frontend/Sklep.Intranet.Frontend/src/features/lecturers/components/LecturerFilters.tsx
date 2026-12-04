import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { LecturerTitle } from "@/features/lecturer-titles/types/lecturerTitle";

interface LecturerFiltersProps {
  firstNameText: string;
  isCreateDisabled?: boolean;
  lastNameText: string;
  lecturerTitles: LecturerTitle[];
  onCreate: () => void;
  onFirstNameTextChange: (value: string) => void;
  onLastNameTextChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onTitleFilterChange: (value: string) => void;
  searchText: string;
  titleFilter: string;
}

export default function LecturerFilters({
  firstNameText,
  isCreateDisabled = false,
  lastNameText,
  lecturerTitles,
  onCreate,
  onFirstNameTextChange,
  onLastNameTextChange,
  onRefresh,
  onSearchTextChange,
  onTitleFilterChange,
  searchText,
  titleFilter,
}: LecturerFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-lecturers">
        <Input
          containerClassName="field-wide"
          id="lecturerSearchText"
          label="Wyszukiwanie ogolne"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: imię, nazwisko, e-mail, tytuł"
          value={searchText}
        />

        <Input
          id="lecturerFirstNameText"
          label="Imie"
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
          id="lecturerTitleFilter"
          label="Tytul"
          onValueChange={onTitleFilterChange}
          value={titleFilter}
        >
          <option value="">Wszystkie</option>
          {lecturerTitles.map((lecturerTitle) => (
            <option key={lecturerTitle.id} value={lecturerTitle.id}>
              {lecturerTitle.name}
            </option>
          ))}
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
