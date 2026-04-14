interface BuyerFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  city: string;
  onCityChange: (value: string) => void;
  onRefresh: () => void;
}

export default function BuyerFilters({
  searchText,
  onSearchTextChange,
  status,
  onStatusChange,
  city,
  onCityChange,
  onRefresh,
}: BuyerFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-lecturers">
        <div className="field field-wide">
          <label htmlFor="buyerSearchText">Wyszukiwanie</label>
          <input
            id="buyerSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Imie, nazwisko, email, login..."
          />
        </div>

        <div className="field">
          <label htmlFor="buyerStatus">Status</label>
          <select
            id="buyerStatus"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="">Wszystkie</option>
            <option value="Nowy">Nowy</option>
            <option value="Aktywny">Aktywny</option>
            <option value="VIP">VIP</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="buyerCity">Miasto</label>
          <input
            id="buyerCity"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            placeholder="np. Warszawa"
          />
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
