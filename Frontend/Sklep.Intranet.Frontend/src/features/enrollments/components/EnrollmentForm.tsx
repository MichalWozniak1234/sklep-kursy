import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Enrollment } from "@/features/enrollments/types/enrollment";
import {
  enrollmentStatusOptions,
  type EditableEnrollmentStatusField,
  type EnrollmentStatusFormState,
} from "@/features/enrollments/types/enrollmentForm";
import { formatDateTime, formatPercentage } from "@/utils/format";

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
      <Input label="Kupujący" readOnly value={selectedEnrollment.buyerFullName} />
      <Input label="Email kupującego" readOnly value={selectedEnrollment.buyerEmail} />
      <Input label="Zamówienie" readOnly value={selectedEnrollment.orderNumber} />
      <Input
        label="Kurs"
        readOnly
        value={`${selectedEnrollment.courseCode} - ${selectedEnrollment.courseTitle}`}
      />
      <div className="form-grid-2">
        <Input label="Kod wydania" readOnly value={selectedEnrollment.courseEditionCode} />
        <Input label="Semestr" readOnly value={selectedEnrollment.semesterName} />
      </div>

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
          value={formatPercentage(selectedEnrollment.progressPercentage)}
        />
      </div>

      <div className="form-grid-2">
        <Input
          label="Aktywowano"
          readOnly
          value={formatDateTime(selectedEnrollment.activatedAt)}
        />
        <Input
          label="Data utwórzenia"
          readOnly
          value={formatDateTime(selectedEnrollment.createDatetimeAt)}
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
