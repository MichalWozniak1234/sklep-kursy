import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import RichTextField from "@/components/ui/RichTextField";
import Select from "@/components/ui/Select";
import type { Department } from "@/features/departments/types/department";
import type { JobPosition } from "@/features/job-positions/types/jobPosition";
import type { PortalFunction } from "@/features/portal-functions/types/portalFunction";
import { WORKER_STATUS_OPTIONS } from "@/features/workers/types/worker";
import type { EditableWorkerField, WorkerFormState } from "@/features/workers/types/workerForm";

interface WorkerFormProps {
  formState: WorkerFormState;
  isCreating: boolean;
  isCreatingPortalAccount: boolean;
  isSaving: boolean;
  isSavingPortalFunctions: boolean;
  canEditWorkerHr: boolean;
  canAssignPortalFunctions: boolean;
  departments: Department[];
  jobPositions: JobPosition[];
  portalFunctions: PortalFunction[];
  onCancel: () => void;
  onCreatePortalAccount: () => void;
  onDelete: () => void;
  onSave: () => void;
  onSavePortalFunctions: () => void;
  onTogglePortalFunction: (portalFunctionId: string, checked: boolean) => void;
  onUpdateField: (field: EditableWorkerField, value: string) => void;
  validationErrors: Record<string, string>;
}

export default function WorkerForm({
  formState,
  isCreating,
  isCreatingPortalAccount,
  isSaving,
  isSavingPortalFunctions,
  canEditWorkerHr,
  canAssignPortalFunctions,
  departments,
  jobPositions,
  portalFunctions,
  onCancel,
  onCreatePortalAccount,
  onDelete,
  onSave,
  onSavePortalFunctions,
  onTogglePortalFunction,
  onUpdateField,
  validationErrors,
}: WorkerFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const canCreatePortalAccount =
    canEditWorkerHr &&
    formState.id !== null &&
    !formState.hasPortalAccount &&
    formState.firstName.trim().length > 0 &&
    formState.lastName.trim().length > 0;

  const hrFieldsDisabled = !canEditWorkerHr || isSaving || isCreatingPortalAccount;

  return (
    <div className="details-form">
      <Input
        error={validationErrors.firstName}
        id="workerFirstName"
        label="Imie"
        onValueChange={(value) => onUpdateField("firstName", value)}
        readOnly={hrFieldsDisabled}
        value={formState.firstName}
      />
      <Input
        error={validationErrors.lastName}
        id="workerLastName"
        label="Nazwisko"
        onValueChange={(value) => onUpdateField("lastName", value)}
        readOnly={hrFieldsDisabled}
        value={formState.lastName}
      />
      <Input
        error={validationErrors.contactEmail}
        id="workerContactEmail"
        label="Mail kontaktowy"
        onValueChange={(value) => onUpdateField("contactEmail", value)}
        readOnly={hrFieldsDisabled}
        type="email"
        value={formState.contactEmail}
      />
      <Input
        error={validationErrors.contactPhone}
        id="workerContactPhone"
        label="Telefon kontaktowy"
        onValueChange={(value) => onUpdateField("contactPhone", value)}
        readOnly={hrFieldsDisabled}
        value={formState.contactPhone}
      />
      <Select
        error={validationErrors.departmentId}
        id="workerDepartmentId"
        label="Dzial"
        onValueChange={(value) => onUpdateField("departmentId", value)}
        disabled={hrFieldsDisabled}
        value={formState.departmentId}
      >
        <option value="">Wybierz dzial</option>
        {departments.map((department) => (
          <option key={department.id} value={department.id}>
            {department.name}
          </option>
        ))}
      </Select>
      <Select
        error={validationErrors.jobPositionId}
        id="workerJobPositionId"
        label="Stanowisko"
        onValueChange={(value) => onUpdateField("jobPositionId", value)}
        disabled={hrFieldsDisabled}
        value={formState.jobPositionId}
      >
        <option value="">Wybierz stanowisko</option>
        {jobPositions.map((jobPosition) => (
          <option key={jobPosition.id} value={jobPosition.id}>
            {jobPosition.name}
          </option>
        ))}
      </Select>
      <Select
        id="workerStatus"
        label="Status"
        onValueChange={(value) => onUpdateField("status", value)}
        disabled={hrFieldsDisabled}
        value={formState.status}
      >
        {WORKER_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
      <Input
        id="workerEmployeeNumber"
        label="Numer pracownika"
        onValueChange={(value) => onUpdateField("employeeNumber", value)}
        readOnly={hrFieldsDisabled}
        value={formState.employeeNumber}
      />
      <Input
        id="workerInstitutionalEmail"
        label="Mail uczelniany (login)"
        readOnly
        value={formState.institutionalEmail || "Brak konta portalu"}
      />
      <RichTextField
        id="workerNotes"
        label="Uwagi"
        onValueChange={(value) => onUpdateField("notes", value)}
        disabled={hrFieldsDisabled}
        rows={4}
        value={formState.notes}
        variant="notes"
      />

      {canAssignPortalFunctions && formState.id !== null ? (
        <div className="form-section">
          <h3>Funkcje portalu</h3>
          <p className="form-hint">
            Zmiany obowiazuja po ponownym zalogowaniu pracownika w portalu.
          </p>
          <div className="checkbox-list">
            {portalFunctions.map((portalFunction) => {
              const checked = formState.portalFunctionIds.includes(String(portalFunction.id));

              return (
                <label className="checkbox-row" key={portalFunction.id}>
                  <input
                    checked={checked}
                    disabled={isSavingPortalFunctions}
                    onChange={(event) =>
                      onTogglePortalFunction(String(portalFunction.id), event.target.checked)
                    }
                    type="checkbox"
                  />
                  <span>{portalFunction.name}</span>
                </label>
              );
            })}
          </div>
          <div className="actions-row">
            <Button
              disabled={isSavingPortalFunctions}
              onClick={onSavePortalFunctions}
              variant="primary"
            >
              {isSavingPortalFunctions ? "Zapisywanie..." : "Zapisz funkcje portalu"}
            </Button>
          </div>
        </div>
      ) : null}

      {canEditWorkerHr ? (
        <div className="actions-row">
          <Button variant="success" onClick={onSave} disabled={isSaving || isCreatingPortalAccount}>
            {isSaving ? "Zapisywanie..." : "Zapisz"}
          </Button>
          {canCreatePortalAccount ? (
            <Button
              variant="primary"
              onClick={onCreatePortalAccount}
              disabled={isSaving || isCreatingPortalAccount}
            >
              {isCreatingPortalAccount ? "Tworzenie konta..." : "Utworz konto portalu"}
            </Button>
          ) : null}
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={isSaving || isCreatingPortalAccount}
          >
            Anuluj
          </Button>
          {formState.id !== null ? (
            <Button
              variant="danger"
              onClick={onDelete}
              disabled={isSaving || isCreatingPortalAccount}
            >
              Usun
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="actions-row">
          <Button variant="secondary" onClick={onCancel}>
            Anuluj
          </Button>
        </div>
      )}
    </div>
  );
}
