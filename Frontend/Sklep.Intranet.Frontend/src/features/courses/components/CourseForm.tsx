import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import TextArea from "@/components/ui/TextArea";
import type { Category } from "@/features/categories/types/category";
import type {
  CourseFormState,
  EditableCourseField,
} from "@/features/courses/types/courseForm";

interface CourseFormProps {
  categories: Category[];
  formState: CourseFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: EditableCourseField, value: string) => void;
}

export default function CourseForm({
  categories,
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
}: CourseFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        id="code"
        label="Kod"
        onValueChange={(value) => onUpdateField("code", value)}
        value={formState.code}
      />

      <Input
        id="title"
        label="Nazwa"
        onValueChange={(value) => onUpdateField("title", value)}
        value={formState.title}
      />

      <TextArea
        id="description"
        label="Opis"
        onValueChange={(value) => onUpdateField("description", value)}
        rows={5}
        value={formState.description}
      />

      <div className="form-grid-2">
        <Select
          id="categoryId"
          label="Kategoria"
          onValueChange={(value) => onUpdateField("categoryId", value)}
          value={formState.categoryId}
        >
          <option value="">Wybierz kategorie</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>

        <Select
          id="isPromoted"
          label="Promowany"
          onValueChange={(value) => onUpdateField("isPromoted", value)}
          value={formState.isPromoted}
        >
          <option value="false">Nie</option>
          <option value="true">Tak</option>
        </Select>
      </div>

      {formState.id !== null ? (
        <div className="form-grid-2">
          <Input label="Kategoria" readOnly value={formState.categoryName} />
          <Input label="Promowany" readOnly value={formState.isPromoted === "true" ? "Tak" : "Nie"} />
        </div>
      ) : null}

      {formState.id !== null ? (
        <div className="form-grid-2">
          <Input label="Liczba wydan" readOnly value={formState.editionCount} />
          <Input label="Aktywne wydania" readOnly value={formState.activeEditionCount} />
        </div>
      ) : null}

      <div className="actions-row">
        <Button variant="success" onClick={onSave} disabled={isSaving}>
          {isSaving ? "Zapisywanie..." : "Zapisz"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Anuluj
        </Button>
        {formState.id !== null ? (
          <Button variant="danger" onClick={onDelete} disabled={isSaving}>
            Usun
          </Button>
        ) : null}
      </div>
    </div>
  );
}
