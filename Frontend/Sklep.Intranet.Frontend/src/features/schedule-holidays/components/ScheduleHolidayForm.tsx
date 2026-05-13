import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Input from "@/components/ui/Input";
import type {
  EditableScheduleHolidayField,
  ScheduleHolidayFormState,
} from "@/features/schedule-holidays/types/scheduleHolidayForm";

interface ScheduleHolidayFormProps {
  formState: ScheduleHolidayFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: <TField extends EditableScheduleHolidayField>(
    field: TField,
    value: ScheduleHolidayFormState[TField]
  ) => void;
  validationErrors: Record<string, string>;
}

export default function ScheduleHolidayForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: ScheduleHolidayFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        error={validationErrors.date}
        id="scheduleHolidayDate"
        label="Data"
        onValueChange={(value) => onUpdateField("date", value)}
        type="date"
        value={formState.date.length >= 10 ? formState.date.slice(0, 10) : formState.date}
      />
      <Input
        error={validationErrors.name}
        id="scheduleHolidayName"
        label="Nazwa"
        onValueChange={(value) => onUpdateField("name", value)}
        value={formState.name}
      />
      <Checkbox
        checked={formState.isActive}
        id="scheduleHolidayIsActive"
        label="Aktywny"
        onCheckedChange={(checked) => onUpdateField("isActive", checked)}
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
