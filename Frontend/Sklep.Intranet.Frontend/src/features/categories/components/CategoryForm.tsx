import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { CategoryFormState } from "@/features/categories/types/categoryForm";

interface CategoryFormProps {
  formState: CategoryFormState;
  isSaving: boolean;
  onCancel: () => void;
  onCreate: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: "name", value: string) => void;
}

export default function CategoryForm({
  formState,
  isSaving,
  onCancel,
  onCreate,
  onDelete,
  onSave,
  onUpdateField,
}: CategoryFormProps) {
  return (
    <div className="details-form">
      <Input
        id="name"
        label="Nazwa"
        onValueChange={(value) => onUpdateField("name", value)}
        value={formState.name}
      />

      <div className="actions-row">
        <Button variant="success" onClick={onSave} disabled={isSaving}>
          {isSaving ? "Zapisywanie..." : "Zapisz"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Anuluj
        </Button>
        <Button onClick={onCreate} disabled={isSaving}>
          Nowa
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
