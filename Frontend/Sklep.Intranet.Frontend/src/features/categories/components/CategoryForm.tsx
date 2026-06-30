import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import CategoryIconPicker from "@/features/categories/components/CategoryIconPicker";
import type { CategoryFormState } from "@/features/categories/types/categoryForm";

interface CategoryFormProps {
  formState: CategoryFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: keyof CategoryFormState, value: string) => void;
  validationErrors: Record<string, string>;
}

export default function CategoryForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: CategoryFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        error={validationErrors.name}
        id="name"
        label="Nazwa"
        onValueChange={(value) => onUpdateField("name", value)}
        value={formState.name}
      />

      <CategoryIconPicker
        error={validationErrors.icon}
        id="categoryIcon"
        label="Ikona w sklepie"
        onValueChange={(value) => onUpdateField("icon", value)}
        value={formState.icon}
      />

      <Checkbox
        checked={formState.isVisibleOnPortal === "true"}
        id="categoryIsVisibleOnPortal"
        label="Pokazuj w sklepie (portal)"
        onCheckedChange={(checked) =>
          onUpdateField("isVisibleOnPortal", checked ? "true" : "false")
        }
      />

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
