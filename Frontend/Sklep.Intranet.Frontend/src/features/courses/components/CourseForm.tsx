import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import TextArea from "@/components/ui/TextArea";
import type { Category } from "@/features/categories/types/category";
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import type {
  CourseFormState,
  EditableCourseField,
} from "@/features/courses/types/courseForm";

interface CourseFormProps {
  categories: Category[];
  formState: CourseFormState;
  isCreating: boolean;
  isSaving: boolean;
  lecturers: Lecturer[];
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
  lecturers,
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
        <Input
          id="price"
          label="Cena"
          onValueChange={(value) => onUpdateField("price", value)}
          value={formState.price}
        />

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
      </div>

      <Select
        id="lecturerId"
        label="Prowadzacy"
        onValueChange={(value) => onUpdateField("lecturerId", value)}
        value={formState.lecturerId}
      >
        <option value="">Wybierz prowadzacego</option>
        {lecturers.map((lecturer) => (
          <option key={lecturer.id} value={lecturer.id}>
            {lecturer.fullName}
          </option>
        ))}
      </Select>

      {formState.id !== null ? (
        <div className="form-grid-2">
          <Input label="Kategoria" readOnly value={formState.categoryName} />
          <Input label="Prowadzacy" readOnly value={formState.lecturerFullName} />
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
