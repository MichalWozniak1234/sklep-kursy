import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { LecturerFormState } from "@/features/lecturers/types/lecturerForm";

interface LecturerFormProps {
  formState: LecturerFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: "titlePrefix" | "firstName" | "lastName", value: string) => void;
  validationErrors: Record<string, string>;
}

export default function LecturerForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: LecturerFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        error={validationErrors.titlePrefix}
        id="titlePrefix"
        label="Tytul"
        onValueChange={(value) => onUpdateField("titlePrefix", value)}
        value={formState.titlePrefix}
      />

      <Input
        error={validationErrors.firstName}
        id="firstName"
        label="Imię"
        onValueChange={(value) => onUpdateField("firstName", value)}
        value={formState.firstName}
      />

      <Input
        error={validationErrors.lastName}
        id="lastName"
        label="Nazwisko"
        onValueChange={(value) => onUpdateField("lastName", value)}
        value={formState.lastName}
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
            Usuń
          </Button>
        ) : null}
      </div>
    </div>
  );
}
