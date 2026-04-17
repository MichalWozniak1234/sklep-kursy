import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Category } from "@/features/categories/types/category";

interface SubjectFiltersProps {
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

export default function SubjectFilters({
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
}: SubjectFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="subjectSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Kod, nazwa, opis, kategoria..."
          value={searchText}
        />

        <Select
          id="subjectCategoryFilter"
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
          id="subjectPromotionFilter"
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
          <Button onClick={onRefresh}>Odśwież</Button>
        </div>
      </div>
    </div>
  );
}

