import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Enrollment } from "@/features/enrollments/types/enrollment";
import {
  enrollmentStatusOptions,
  type EditableEnrollmentStatusField,
  type EnrollmentStatusFormState,
} from "@/features/enrollments/types/enrollmentForm";

interface EnrollmentFormProps {
  formState: EnrollmentStatusFormState;
  isUpdatingStatus: boolean;
  onUpdateField: <TField extends EditableEnrollmentStatusField>(
    field: TField,
    value: EnrollmentStatusFormState[TField]
  ) => void;
  onUpdateStatus: () => void;
  selectedEnrollment: Enrollment | null;
}

export default function EnrollmentForm({
  formState,
  isUpdatingStatus,
  onUpdateField,
  onUpdateStatus,
  selectedEnrollment,
}: EnrollmentFormProps) {
  if (!selectedEnrollment) {
    return <div className="empty-box">Wybierz zapis z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input label="Kupujacy" readOnly value={selectedEnrollment.buyerFullName} />
      <Input label="Email kupujacego" readOnly value={selectedEnrollment.buyerEmail} />
      <Input label="Zamowienie" readOnly value={selectedEnrollment.orderNumber} />
      <Input
        label="Kurs"
        readOnly
        value={`${selectedEnrollment.courseCode} - ${selectedEnrollment.courseTitle}`}
      />

      <div className="form-grid-2">
        <Select
          id="enrollmentStatusEdit"
          label="Status"
          onValueChange={(value) => onUpdateField("status", value)}
          value={formState.status}
        >
          {enrollmentStatusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Input
          label="Postep"
          readOnly
          value={`${selectedEnrollment.progressPercentage.toFixed(2)}%`}
        />
      </div>

      <div className="form-grid-2">
        <Input
          label="Aktywowano"
          readOnly
          value={new Date(selectedEnrollment.activatedAt).toLocaleString()}
        />
        <Input
          label="Data utworzenia"
          readOnly
          value={new Date(selectedEnrollment.createDatetimeAt).toLocaleString()}
        />
      </div>

      <div className="form-grid-2">
        <Input
          id="completedAt"
          label="Data ukonczenia"
          onValueChange={(value) => onUpdateField("completedAt", value)}
          type="datetime-local"
          value={formState.completedAt}
        />
        <Input
          id="expiresAt"
          label="Data wygasniecia"
          onValueChange={(value) => onUpdateField("expiresAt", value)}
          type="datetime-local"
          value={formState.expiresAt}
        />
      </div>

      <div className="actions-row">
        <Button onClick={onUpdateStatus} disabled={isUpdatingStatus}>
          {isUpdatingStatus ? "Zmiana statusu..." : "Zmien status"}
        </Button>
      </div>
    </div>
  );
}
