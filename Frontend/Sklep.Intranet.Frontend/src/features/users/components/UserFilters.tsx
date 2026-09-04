import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

interface UserFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  activityStatus: string;
  onActivityStatusChange: (value: string) => void;
  emailStatus: string;
  onEmailStatusChange: (value: string) => void;
  hasBuyerProfile: string;
  onHasBuyerProfileChange: (value: string) => void;
  includeDeleted: boolean;
  onCreate: () => void;
  onIncludeDeletedChange: (value: boolean) => void;
  onRefresh: () => void;
}

export default function UserFilters({
  searchText,
  isCreateDisabled = false,
  onSearchTextChange,
  activityStatus,
  onActivityStatusChange,
  emailStatus,
  onEmailStatusChange,
  hasBuyerProfile,
  onHasBuyerProfileChange,
  includeDeleted,
  onCreate,
  onIncludeDeletedChange,
  onRefresh,
}: UserFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="userSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: login, e-mail, nazwisko, rola..."
          value={searchText}
        />

        <Select
          id="userActivityStatus"
          label="Aktywność"
          onValueChange={onActivityStatusChange}
          value={activityStatus}
        >
          <option value="">Wszystkie</option>
          <option value="active">Aktywni</option>
          <option value="inactive">Nieaktywni</option>
        </Select>

        <Select
          id="userEmailStatus"
          label="E-mail"
          onValueChange={onEmailStatusChange}
          value={emailStatus}
        >
          <option value="">Wszystkie</option>
          <option value="confirmed">Potwierdzone</option>
          <option value="unconfirmed">Niepotwierdzone</option>
        </Select>

        <Select
          id="userHasBuyerProfile"
          label="Profil kupującego"
          onValueChange={onHasBuyerProfileChange}
          value={hasBuyerProfile}
        >
          <option value="">Wszystkie</option>
          <option value="yes">Powiązane</option>
          <option value="no">Bez profilu</option>
        </Select>
      </div>

      <div className="actions-row filters-actions-row">
        <div className="filters-actions-group">
          <Button onClick={onCreate} disabled={isCreateDisabled}>
            Dodaj
          </Button>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={includeDeleted}
              onChange={(event) => onIncludeDeletedChange(event.target.checked)}
            />
            Pokaż usuniętych
          </label>
        </div>
        <div className="filters-actions-group">
          <Button onClick={onRefresh}>Odśwież</Button>
        </div>
      </div>
    </div>
  );
}

