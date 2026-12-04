import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import { formatBlockDurationMinutes } from "@/features/schedule-standard-blocks/mappers/scheduleStandardBlockMappers";
import type {
  EditableScheduleStandardBlockField,
  ScheduleStandardBlockFormState,
} from "@/features/schedule-standard-blocks/types/scheduleStandardBlockForm";
import { timeInputValueToMinutes } from "@/features/schedule/utils/scheduleBlockHours";

interface ScheduleStandardBlockFormProps {
  formState: ScheduleStandardBlockFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: <TField extends EditableScheduleStandardBlockField>(
    field: TField,
    value: ScheduleStandardBlockFormState[TField]
  ) => void;
  validationErrors: Record<string, string>;
}

function previewDurationLabel(formState: ScheduleStandardBlockFormState): string {
  const startMinutes = timeInputValueToMinutes(formState.startTime.trim());
  const endMinutes = timeInputValueToMinutes(formState.endTime.trim());
  if (startMinutes == null || endMinutes == null || startMinutes >= endMinutes) {
    return "—";
  }

  return formatBlockDurationMinutes(startMinutes, endMinutes);
}

export default function ScheduleStandardBlockForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: ScheduleStandardBlockFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input
        error={validationErrors.sortOrder}
        id="scheduleStandardBlockSortOrder"
        inputMode="numeric"
        label="Kolejnosc (SortOrder)"
        onValueChange={(value) => onUpdateField("sortOrder", value.replace(/[^\d]/g, ""))}
        value={formState.sortOrder}
      />
      <Input
        error={validationErrors.startTime}
        id="scheduleStandardBlockStartTime"
        label="Godzina rozpoczecia"
        onValueChange={(value) => onUpdateField("startTime", value)}
        type="time"
        value={formState.startTime}
      />
      <Input
        error={validationErrors.endTime}
        id="scheduleStandardBlockEndTime"
        label="Godzina zakonczenia"
        onValueChange={(value) => onUpdateField("endTime", value)}
        type="time"
        value={formState.endTime}
      />
      <p className="schedule-standard-block-form__hint">
        Czas trwania bloku: <strong>{previewDurationLabel(formState)}</strong>
      </p>
      <Checkbox
        checked={formState.isActive}
        id="scheduleStandardBlockIsActive"
        label="Aktywny"
        onCheckedChange={(checked) => onUpdateField("isActive", checked)}
      />
      <p className="schedule-standard-block-form__hint">
        Po zapisie harmonogram i wizard pobieraja bloki z API (cache backendu: ok. 2 min).
      </p>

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
