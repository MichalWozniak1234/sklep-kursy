import Button from "@/components/ui/Button";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Input from "@/components/ui/Input";
import type { CourseDeliveryFormFormState } from "@/features/course-delivery-forms/types/courseDeliveryFormForm";

interface CourseDeliveryFormFormProps {
  formState: CourseDeliveryFormFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: "name" | "hourlyRate", value: string) => void;
  validationErrors: Record<string, string>;
}

export default function CourseDeliveryFormForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: CourseDeliveryFormFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        error={validationErrors.name}
        id="courseDeliveryFormName"
        label="Nazwa"
        onValueChange={(value) => onUpdateField("name", value)}
        value={formState.name}
      />

      <Input
        error={validationErrors.hourlyRate}
        id="courseDeliveryFormHourlyRate"
        label="Stawka godzinowa"
        min="0"
        onValueChange={(value) => onUpdateField("hourlyRate", value)}
        step="0.01"
        suffix="PLN"
        type="number"
        value={formState.hourlyRate}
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
      <FormStatusMessage />
    </div>
  );
}
