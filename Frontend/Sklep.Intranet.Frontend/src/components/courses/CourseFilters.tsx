import type { Category } from "../../types/category";
import type { Lecturer } from "../../types/lecturer";

interface CourseFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  selectedCategoryId: string;
  onSelectedCategoryIdChange: (value: string) => void;
  selectedLecturerId: string;
  onSelectedLecturerIdChange: (value: string) => void;
  minPrice: string;
  onMinPriceChange: (value: string) => void;
  maxPrice: string;
  onMaxPriceChange: (value: string) => void;
  categories: Category[];
  lecturers: Lecturer[];
  onRefresh: () => void;
}

export default function CourseFilters({
  searchText,
  onSearchTextChange,
  selectedCategoryId,
  onSelectedCategoryIdChange,
  selectedLecturerId,
  onSelectedLecturerIdChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  categories,
  lecturers,
  onRefresh,
}: CourseFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <div className="field field-wide">
          <label htmlFor="courseSearchText">Wyszukiwanie</label>
          <input
            id="courseSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Kod, tytul, opis..."
          />
        </div>

        <div className="field">
          <label htmlFor="courseCategoryFilter">Kategoria</label>
          <select
            id="courseCategoryFilter"
            value={selectedCategoryId}
            onChange={(event) => onSelectedCategoryIdChange(event.target.value)}
          >
            <option value="">Wszystkie</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="courseLecturerFilter">Prowadzacy</label>
          <select
            id="courseLecturerFilter"
            value={selectedLecturerId}
            onChange={(event) => onSelectedLecturerIdChange(event.target.value)}
          >
            <option value="">Wszyscy</option>
            {lecturers.map((lecturer) => (
              <option key={lecturer.id} value={lecturer.id}>
                {lecturer.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="courseMinPrice">Cena od</label>
          <input
            id="courseMinPrice"
            value={minPrice}
            onChange={(event) => onMinPriceChange(event.target.value)}
            placeholder="0"
          />
        </div>

        <div className="field">
          <label htmlFor="courseMaxPrice">Cena do</label>
          <input
            id="courseMaxPrice"
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(event.target.value)}
            placeholder="999"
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
