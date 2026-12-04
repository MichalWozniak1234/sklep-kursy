import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Department } from "@/features/departments/types/department";

interface WorkerFiltersProps {
  canCreate?: boolean;
  departments: Department[];
  departmentFilter: string;
  firstNameText: string;
  isCreateDisabled?: boolean;
  lastNameText: string;
  onCreate: () => void;
  onDepartmentFilterChange: (value: string) => void;
  onFirstNameTextChange: (value: string) => void;
  onLastNameTextChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function WorkerFilters({
  canCreate = true,
  departments,
  departmentFilter,
  firstNameText,
  isCreateDisabled = false,
  lastNameText,
  onCreate,
  onDepartmentFilterChange,
  onFirstNameTextChange,
  onLastNameTextChange,
  onRefresh,
  onSearchTextChange,
  searchText,
}: WorkerFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-lecturers">
        <Input
          containerClassName="field-wide"
          id="workerSearch"
          label="Wyszukiwanie ogolne"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: imię, nazwisko, e-mail, numer"
          value={searchText}
        />

        <Input
          id="workerFirstNameFilter"
          label="Imie"
          onValueChange={onFirstNameTextChange}
          placeholder="np. Jan"
          value={firstNameText}
        />

        <Input
          id="workerLastNameFilter"
          label="Nazwisko"
          onValueChange={onLastNameTextChange}
          placeholder="np. Kowalski"
          value={lastNameText}
        />

        <Select
          id="workerDepartmentFilter"
          label="Dzial"
          onValueChange={onDepartmentFilterChange}
          value={departmentFilter}
        >
          <option value="">Wszystkie</option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="actions-row filters-actions-row">
        {canCreate ? (
          <Button onClick={onCreate} disabled={isCreateDisabled}>
            Dodaj
          </Button>
        ) : null}
        <div className="filters-actions-group">
          <Button onClick={onRefresh}>Odswiez</Button>
        </div>
      </div>
    </div>
  );
}
