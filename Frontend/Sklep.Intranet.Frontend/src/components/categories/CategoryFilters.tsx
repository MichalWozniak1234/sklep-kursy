interface CategoryFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  startsWith: string;
  onStartsWithChange: (value: string) => void;
  nameLength: string;
  onNameLengthChange: (value: string) => void;
  letters: string[];
  onRefresh: () => void;
}

export default function CategoryFilters({
  searchText,
  onSearchTextChange,
  startsWith,
  onStartsWithChange,
  nameLength,
  onNameLengthChange,
  letters,
  onRefresh,
}: CategoryFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-categories">
        <div className="field field-wide">
          <label htmlFor="categorySearchText">Nazwa kategorii</label>
          <input
            id="categorySearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Szukaj po nazwie..."
          />
        </div>

        <div className="field">
          <label htmlFor="categoryStartsWith">Pierwsza litera</label>
          <select
            id="categoryStartsWith"
            value={startsWith}
            onChange={(event) => onStartsWithChange(event.target.value)}
          >
            <option value="">Dowolna</option>
            {letters.map((letter) => (
              <option key={letter} value={letter}>
                {letter}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="categoryNameLength">Dlugosc nazwy</label>
          <select
            id="categoryNameLength"
            value={nameLength}
            onChange={(event) => onNameLengthChange(event.target.value)}
          >
            <option value="all">Wszystkie</option>
            <option value="short">Krotkie do 8 znakow</option>
            <option value="long">Dluzsze niz 8 znakow</option>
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
