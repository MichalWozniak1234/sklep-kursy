import { useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Category } from "@/features/categories/types/category";

interface CourseImageLibraryFiltersProps {
  categories: Category[];
  isUploading: boolean;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onSelectedCategoryIdChange: (value: string) => void;
  onUpload: (file: File, categoryId: string) => void;
  searchText: string;
  selectedCategoryId: string;
}

export default function CourseImageLibraryFilters({
  categories,
  isUploading,
  onRefresh,
  onSearchTextChange,
  onSelectedCategoryIdChange,
  onUpload,
  searchText,
  selectedCategoryId,
}: CourseImageLibraryFiltersProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadCategoryId, setUploadCategoryId] = useState(selectedCategoryId);

  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-categories">
        <Input
          containerClassName="field-wide"
          id="courseImageLibrarySearch"
          label="Nazwa pliku lub kategoria"
          onValueChange={onSearchTextChange}
          placeholder="Od 3 znaków: nazwa pliku lub kategoria"
          value={searchText}
        />

        <Select
          id="courseImageLibraryCategoryFilter"
          label="Filtr kategorii"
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
          id="courseImageLibraryUploadCategory"
          label="Kategoria dodawanego zdjecia"
          onValueChange={setUploadCategoryId}
          value={uploadCategoryId}
        >
          <option value="">Wybierz</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </div>

      <input
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            onUpload(file, uploadCategoryId);
          }
          event.target.value = "";
        }}
        ref={inputRef}
        type="file"
      />

      <div className="actions-row filters-actions-row">
        <Button
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          {isUploading ? "Dodawanie..." : "Dodaj zdjecie"}
        </Button>
        <div className="filters-actions-group">
          <Button onClick={onRefresh} type="button" variant="secondary">
            Odśwież
          </Button>
        </div>
      </div>
    </div>
  );
}
