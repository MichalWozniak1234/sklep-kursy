import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { LecturerFormState } from "@/features/lecturers/types/lecturerForm";

interface LecturerFormProps {
  formState: LecturerFormState;
  isSaving: boolean;
  onCancel: () => void;
  onCreate: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: "firstName" | "lastName", value: string) => void;
}

export default function LecturerForm({
  formState,
  isSaving,
  onCancel,
  onCreate,
  onDelete,
  onSave,
  onUpdateField,
}: LecturerFormProps) {
  return (
    <div className="details-form">
      <Input
        id="firstName"
        label="Imie"
        onValueChange={(value) => onUpdateField("firstName", value)}
        value={formState.firstName}
      />

      <Input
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
        <Button onClick={onCreate} disabled={isSaving}>
          Nowy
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
