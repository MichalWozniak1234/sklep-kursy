import FormStatusMessage from "@/components/common/FormStatusMessage";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import {
  getSemesterTypeLabel,
  semesterTypeOptions,
} from "@/features/semesters/types/semester";
import type { SemesterFormState } from "@/features/semesters/types/semesterForm";

interface SemesterFormProps {
  formState: SemesterFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: keyof SemesterFormState, value: string) => void;
  validationErrors: Record<string, string>;
}

export default function SemesterForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: SemesterFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Semestr</p>
          <h2 className="entity-editor-title">{formState.name || "Nowy semestr"}</h2>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Typ</span>
            <strong>{getSemesterTypeLabel(formState.type)}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Rok akademicki</span>
            <strong>
              {formState.academicYearStart || "-"} / {formState.academicYearEnd || "-"}
            </strong>
          </div>
        </div>
      </div>

      <section className="editor-section">
        <div className="editor-section-heading">
          <h3>Dane semestru</h3>
          <p>Podstawowe informacje organizacyjne semestru akademickiego.</p>
        </div>

        <Input
          error={validationErrors.name}
          id="semesterName"
          label="Nazwa"
          onValueChange={(value) => onUpdateField("name", value)}
          value={formState.name}
        />

        <div className="form-grid-2">
          <Select
            error={validationErrors.type}
            id="semesterType"
            label="Typ"
            onValueChange={(value) => onUpdateField("type", value)}
            value={formState.type}
          >
            {semesterTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Input
            error={validationErrors.academicYearStart}
            id="semesterAcademicYearStart"
            label="Rok akademicki od"
            onValueChange={(value) => onUpdateField("academicYearStart", value)}
            type="number"
            value={formState.academicYearStart}
          />
        </div>

        <div className="form-grid-2">
          <Input
            error={validationErrors.academicYearEnd}
            id="semesterAcademicYearEnd"
            label="Rok akademicki do"
            onValueChange={(value) => onUpdateField("academicYearEnd", value)}
            type="number"
            value={formState.academicYearEnd}
          />

          <Input
            label="Zakres"
            readOnly
            value={`${formState.academicYearStart || "-"} / ${formState.academicYearEnd || "-"}`}
          />
        </div>

        <div className="form-grid-2">
          <Input
            error={validationErrors.startDate}
            id="semesterStartDate"
            label="Data startu"
            onValueChange={(value) => onUpdateField("startDate", value)}
            type="date"
            value={formState.startDate}
          />

          <Input
            error={validationErrors.endDate}
            id="semesterEndDate"
            label="Data zakonczenia"
            onValueChange={(value) => onUpdateField("endDate", value)}
            type="date"
            value={formState.endDate}
          />
        </div>

        <div className="form-grid-2">
          <Input
            error={validationErrors.enrollmentStartAt}
            id="semesterEnrollmentStartAt"
            label="Domyslny start zapisow"
            onValueChange={(value) => onUpdateField("enrollmentStartAt", value)}
            type="datetime-local"
            value={formState.enrollmentStartAt}
          />

          <Input
            error={validationErrors.enrollmentEndAt}
            id="semesterEnrollmentEndAt"
            label="Domyslny koniec zapisow"
            onValueChange={(value) => onUpdateField("enrollmentEndAt", value)}
            type="datetime-local"
            value={formState.enrollmentEndAt}
          />
        </div>
      </section>

      <div className="editor-footer-actions">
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
      <FormStatusMessage />
    </div>
  );
}
