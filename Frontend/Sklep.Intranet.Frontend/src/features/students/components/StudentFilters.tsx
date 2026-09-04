import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

interface StudentFiltersProps {
  isCreateDisabled: boolean;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onStudyModeFilterChange: (value: string) => void;
  searchText: string;
  statusFilter: string;
  studyModeFilter: string;
}

export default function StudentFilters({
  isCreateDisabled,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onStatusFilterChange,
  onStudyModeFilterChange,
  searchText,
  statusFilter,
  studyModeFilter,
}: StudentFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid">
        <Input
          containerClassName="field-wide"
          id="studentSearch"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: album, imię, nazwisko, e-mail"
          value={searchText}
        />
        <Select
          id="studentStudyModeFilter"
          label="Tryb"
          onValueChange={onStudyModeFilterChange}
          value={studyModeFilter}
        >
          <option value="">Wszystkie</option>
          <option value="1">Stacjonarnie</option>
          <option value="2">Online</option>
        </Select>
        <Select
          id="studentStatusFilter"
          label="Status"
          onValueChange={onStatusFilterChange}
          value={statusFilter}
        >
          <option value="">Wszystkie</option>
          <option value="1">Aktywny</option>
          <option value="2">Nieaktywny</option>
          <option value="3">Zawieszony</option>
          <option value="4">Absolwent</option>
          <option value="5">Rezygnacja</option>
        </Select>
      </div>

      <div className="actions-row filters-actions-row">
        <Button onClick={onCreate} disabled={isCreateDisabled}>
          Dodaj
        </Button>
        <div className="filters-actions-group">
          <Button onClick={onRefresh} disabled={isCreateDisabled}>
            Odswiez
          </Button>
        </div>
      </div>
    </div>
  );
}
