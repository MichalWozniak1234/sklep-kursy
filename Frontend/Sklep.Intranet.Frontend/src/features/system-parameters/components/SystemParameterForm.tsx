import Button from "@/components/ui/Button";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Input from "@/components/ui/Input";
import { getSystemParameterValueTypeLabel } from "@/features/system-parameters/types/systemParameter";
import type { SystemParameterFormState } from "@/features/system-parameters/types/systemParameterForm";

interface SystemParameterFormProps {
  formState: SystemParameterFormState;
  isSaving: boolean;
  onCancel: () => void;
  onSave: () => void;
  onUpdateField: (field: "value", value: string) => void;
  validationErrors: Record<string, string>;
}

export default function SystemParameterForm({
  formState,
  isSaving,
  onCancel,
  onSave,
  onUpdateField,
  validationErrors,
}: SystemParameterFormProps) {
  if (formState.id === null) {
    return <div className="empty-box">Wybierz parametr z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input id="systemParameterKey" label="Klucz" readOnly value={formState.key} />
      <Input id="systemParameterName" label="Nazwa" readOnly value={formState.name} />
      <Input
        id="systemParameterDescription"
        label="Opis"
        readOnly
        value={formState.description}
      />
      <Input
        id="systemParameterValueType"
        label="Typ wartosci"
        readOnly
        value={getSystemParameterValueTypeLabel(formState.valueType)}
      />
      <Input
        error={validationErrors.value}
        id="systemParameterValue"
        label="Wartosc"
        onValueChange={(value) => onUpdateField("value", value)}
        readOnly={!formState.isEditable}
        value={formState.value}
      />

      <div className="actions-row">
        <Button
          variant="success"
          onClick={onSave}
          disabled={isSaving || !formState.isEditable}
        >
          {isSaving ? "Zapisywanie..." : "Zapisz"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Anuluj
        </Button>
      </div>
      <FormStatusMessage />
    </div>
  );
}
