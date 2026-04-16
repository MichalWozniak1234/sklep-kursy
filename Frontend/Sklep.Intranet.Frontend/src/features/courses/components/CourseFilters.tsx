import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Category } from "@/features/categories/types/category";

interface CourseFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  onCreate: () => void;
  selectedCategoryId: string;
  onSelectedCategoryIdChange: (value: string) => void;
  promotionFilter: string;
  onPromotionFilterChange: (value: string) => void;
  categories: Category[];
  onRefresh: () => void;
}

export default function CourseFilters({
  searchText,
  isCreateDisabled = false,
  onSearchTextChange,
  onCreate,
  selectedCategoryId,
  onSelectedCategoryIdChange,
  promotionFilter,
  onPromotionFilterChange,
  categories,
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
          placeholder="Kod, tytuł, opis, kategoria..."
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
          id="coursePromotionFilter"
          label="Promocja"
          onValueChange={onPromotionFilterChange}
          value={promotionFilter}
        >
          <option value="">Wszystkie</option>
          <option value="true">Tylko promowane</option>
          <option value="false">Tylko standardowe</option>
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
