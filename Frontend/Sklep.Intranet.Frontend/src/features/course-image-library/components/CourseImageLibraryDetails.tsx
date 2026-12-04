import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Select from "@/components/ui/Select";
import type { Category } from "@/features/categories/types/category";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseImageLibraryDetailsProps {
  categories: Category[];
  image: CourseImageLibraryItem | null;
  isSaving: boolean;
  onDelete: () => void;
  onSave: (categoryId: string, isActive: boolean) => void;
}

export default function CourseImageLibraryDetails({
  categories,
  image,
  isSaving,
  onDelete,
  onSave,
}: CourseImageLibraryDetailsProps) {
  const [categoryId, setCategoryId] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    setCategoryId(image ? String(image.categoryId) : "");
    setIsActive(image?.isActive ?? true);
  }, [image]);

  if (!image) {
    return <div className="empty-box">Wybierz zdjecie z galerii.</div>;
  }

  const imageUrl = resolveMediaUrl(image.imageUrl);

  return (
    <div className="details-form course-image-admin-details">
      {imageUrl ? (
        <img
          alt={image.fileName}
          className="course-image-admin-details__preview"
          src={imageUrl}
        />
      ) : null}

      <div className="summary-grid">
        <div className="summary-card">
          <span>Plik</span>
          <strong>{image.fileName}</strong>
        </div>
        <div className="summary-card">
          <span>Kategoria</span>
          <strong>{image.categoryName}</strong>
        </div>
        <div className="summary-card">
          <span>Status</span>
          <strong>{image.isActive ? "Aktywne" : "Nieaktywne"}</strong>
        </div>
        <div className="summary-card">
          <span>Zrodlo</span>
          <strong>{image.isAiGenerated ? "AI" : "Biblioteka"}</strong>
        </div>
      </div>

      <div className="field">
        <label>Adres</label>
        <input readOnly value={image.imageUrl} />
      </div>

      <Select
        id="courseImageLibraryDetailsCategory"
        label="Kategoria"
        onValueChange={setCategoryId}
        value={categoryId}
      >
        <option value="">Wybierz kategorie</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </Select>

      <Checkbox
        checked={isActive}
        id="courseImageLibraryDetailsIsActive"
        label="Zdjecie aktywne w losowaniu i wyborze"
        onCheckedChange={setIsActive}
      />

      <div className="actions-row">
        <Button
          disabled={isSaving}
          onClick={() => onSave(categoryId, isActive)}
          type="button"
          variant="success"
        >
          {isSaving ? "Zapisywanie..." : "Zapisz"}
        </Button>
        <Button disabled={isSaving} onClick={onDelete} type="button" variant="danger">
          {isSaving ? "Usuwanie..." : "Usun zdjecie"}
        </Button>
      </div>
    </div>
  );
}
