import { useMemo } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import MultiSelect from "@/components/ui/MultiSelect";
import type { Category } from "@/features/categories/types/category";

interface SubjectFiltersProps {
  searchText: string;
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  onCreate: () => void;
  selectedCategoryIds: string[];
  onSelectedCategoryIdsChange: (values: string[]) => void;
  categories: Category[];
  onRefresh: () => void;
}

export default function SubjectFilters({
  searchText,
  isCreateDisabled = false,
  onSearchTextChange,
  onCreate,
  selectedCategoryIds,
  onSelectedCategoryIdsChange,
  categories,
  onRefresh,
}: SubjectFiltersProps) {
  const categoryOptions = useMemo(
    () =>
      categories.map((category) => ({
        value: String(category.id),
        label: category.name,
      })),
    [categories]
  );

  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-subjects">
        <Input
          containerClassName="field-wide"
          id="subjectSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: kod, nazwa, kategoria"
          value={searchText}
        />

        <MultiSelect
          id="subjectCategoryFilter"
          label="Kategoria"
          onChange={onSelectedCategoryIdsChange}
          options={categoryOptions}
          placeholder="Wszystkie"
          selectedValues={selectedCategoryIds}
        />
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
