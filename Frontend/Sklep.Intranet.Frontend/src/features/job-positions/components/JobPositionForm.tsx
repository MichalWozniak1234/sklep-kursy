import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { JobPositionFormState } from "@/features/job-positions/types/jobPositionForm";

interface JobPositionFormProps {
  formState: JobPositionFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: "name" | "code", value: string) => void;
  validationErrors: Record<string, string>;
}

export default function JobPositionForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: JobPositionFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        error={validationErrors.name}
        id="jobPositionName"
        label="Nazwa"
        onValueChange={(value) => onUpdateField("name", value)}
        value={formState.name}
      />
      <Input
        id="jobPositionCode"
        label="Kod"
        onValueChange={(value) => onUpdateField("code", value)}
        value={formState.code}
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
