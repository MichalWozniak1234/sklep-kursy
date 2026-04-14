interface UserFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  activityStatus: string;
  onActivityStatusChange: (value: string) => void;
  emailStatus: string;
  onEmailStatusChange: (value: string) => void;
  hasBuyerProfile: string;
  onHasBuyerProfileChange: (value: string) => void;
  includeDeleted: boolean;
  onIncludeDeletedChange: (value: boolean) => void;
  onRefresh: () => void;
}

export default function UserFilters({
  searchText,
  onSearchTextChange,
  activityStatus,
  onActivityStatusChange,
  emailStatus,
  onEmailStatusChange,
  hasBuyerProfile,
  onHasBuyerProfileChange,
  includeDeleted,
  onIncludeDeletedChange,
  onRefresh,
}: UserFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <div className="field field-wide">
          <label htmlFor="userSearchText">Wyszukiwanie</label>
          <input
            id="userSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Login, e-mail, status, profil kupujacego..."
          />
        </div>

        <div className="field">
          <label htmlFor="userActivityStatus">Aktywnosc</label>
          <select
            id="userActivityStatus"
            value={activityStatus}
            onChange={(event) => onActivityStatusChange(event.target.value)}
          >
            <option value="">Wszystkie</option>
            <option value="active">Aktywni</option>
            <option value="inactive">Nieaktywni</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="userEmailStatus">E-mail</label>
          <select
            id="userEmailStatus"
            value={emailStatus}
            onChange={(event) => onEmailStatusChange(event.target.value)}
          >
            <option value="">Wszystkie</option>
            <option value="confirmed">Potwierdzone</option>
            <option value="unconfirmed">Niepotwierdzone</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="userHasBuyerProfile">Profil kupujacego</label>
          <select
            id="userHasBuyerProfile"
            value={hasBuyerProfile}
            onChange={(event) => onHasBuyerProfileChange(event.target.value)}
          >
            <option value="">Wszystkie</option>
            <option value="yes">Powiazane</option>
            <option value="no">Bez profilu</option>
          </select>
        </div>
      </div>

      <div className="actions-row">
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(event) => onIncludeDeletedChange(event.target.checked)}
          />
          Pokaz usunietych
        </label>

        <div className="actions-row actions-row-end">
          <button className="btn btn-primary" onClick={onRefresh}>
            Filtruj
          </button>
        </div>
      </div>
    </div>
  );
}
