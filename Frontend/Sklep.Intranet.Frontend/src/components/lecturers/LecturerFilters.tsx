interface LecturerFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  firstNameText: string;
  onFirstNameTextChange: (value: string) => void;
  lastNameText: string;
  onLastNameTextChange: (value: string) => void;
  sortMode: string;
  onSortModeChange: (value: string) => void;
  onRefresh: () => void;
}

export default function LecturerFilters({
  searchText,
  onSearchTextChange,
  firstNameText,
  onFirstNameTextChange,
  lastNameText,
  onLastNameTextChange,
  sortMode,
  onSortModeChange,
  onRefresh,
}: LecturerFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-lecturers">
        <div className="field field-wide">
          <label htmlFor="lecturerSearchText">Wyszukiwanie ogolne</label>
          <input
            id="lecturerSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Imie i nazwisko..."
          />
        </div>

        <div className="field">
          <label htmlFor="lecturerFirstNameText">Imie</label>
          <input
            id="lecturerFirstNameText"
            value={firstNameText}
            onChange={(event) => onFirstNameTextChange(event.target.value)}
            placeholder="np. Jan"
          />
        </div>

        <div className="field">
          <label htmlFor="lecturerLastNameText">Nazwisko</label>
          <input
            id="lecturerLastNameText"
            value={lastNameText}
            onChange={(event) => onLastNameTextChange(event.target.value)}
            placeholder="np. Kowalski"
          />
        </div>

        <div className="field">
          <label htmlFor="lecturerSortMode">Sortowanie</label>
          <select
            id="lecturerSortMode"
            value={sortMode}
            onChange={(event) => onSortModeChange(event.target.value)}
          >
            <option value="id">Id</option>
            <option value="fullName">Pelne imie i nazwisko</option>
            <option value="firstName">Imie</option>
            <option value="lastName">Nazwisko</option>
          </select>
        </div>
      </div>

      <div className="actions-row actions-row-end">
        <button className="btn btn-primary" onClick={onRefresh}>
          Filtruj
        </button>
      </div>
    </div>
  );
}
