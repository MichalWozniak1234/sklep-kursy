import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Category } from "@/features/categories/types/category";
import type { Lecturer } from "@/features/lecturers/types/lecturer";

interface CourseFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  onCreate: () => void;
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
  isCreateDisabled = false,
  onSearchTextChange,
  onCreate,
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
        <Input
          containerClassName="field-wide"
          id="courseSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Kod, tytul, opis..."
          value={searchText}
        />

        <Select
          id="courseCategoryFilter"
          label="Kategoria"
          onValueChange={onSelectedCategoryIdChange}
          value={selectedCategoryId}
        >
          <option value="">Wszystkie</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>

        <Select
          id="courseLecturerFilter"
          label="Prowadzacy"
          onValueChange={onSelectedLecturerIdChange}
          value={selectedLecturerId}
        >
          <option value="">Wszyscy</option>
          {lecturers.map((lecturer) => (
            <option key={lecturer.id} value={lecturer.id}>
              {lecturer.fullName}
            </option>
          ))}
        </Select>

        <Input
          id="courseMinPrice"
          label="Cena od"
          onValueChange={onMinPriceChange}
          placeholder="0"
          value={minPrice}
        />

        <Input
          id="courseMaxPrice"
          label="Cena do"
          onValueChange={onMaxPriceChange}
          placeholder="999"
          value={maxPrice}
        />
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
