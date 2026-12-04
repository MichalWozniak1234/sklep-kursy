import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import TextArea from "@/components/ui/TextArea";
import type { StudyPlanListItem } from "@/features/study-plans/types/studyPlan";
import type { Student } from "@/features/students/types/student";
import type {
  EditableStudentField,
  StudentFormState,
} from "@/features/students/types/studentForm";
import { StudentFinancialSection } from "@/features/student-billing/components/BillingAdminSections";

interface StudentFormProps {
  formState: StudentFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: EditableStudentField, value: string) => void;
  selectedStudent: Student | null;
  studyPlanOptions: StudyPlanListItem[];
  validationErrors: Record<string, string>;
}

export default function StudentForm({
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  selectedStudent,
  studyPlanOptions,
  validationErrors,
}: StudentFormProps) {
  if (!selectedStudent && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Student</p>
          <h2 className="entity-editor-title">
            {formState.firstName || formState.lastName
              ? `${formState.firstName} ${formState.lastName}`.trim()
              : "Nowy student"}
          </h2>
          <p>{formState.studentNumber || "Uzupelnij numer albumu i dane konta."}</p>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Semestr</span>
            <strong>{formState.currentSemesterNumber || "1"}</strong>
          </div>
        </div>
      </div>

      <section className="editor-section">
        <div className="editor-section-heading">
          <h3>Konto</h3>
          <p>Dane logowania i status konta studenta.</p>
        </div>

        <div className="form-grid-2">
          <Input
            error={validationErrors.userName}
            id="studentUserName"
            label="Login"
            onValueChange={(value) => onUpdateField("userName", value)}
            value={formState.userName}
          />
          <Input
            error={validationErrors.email}
            id="studentEmail"
            label="E-mail"
            onValueChange={(value) => onUpdateField("email", value)}
            value={formState.email}
          />
        </div>

        {formState.id === null ? (
          <Input
            error={validationErrors.password}
            id="studentPassword"
            label="Haslo"
            onValueChange={(value) => onUpdateField("password", value)}
            type="password"
            value={formState.password}
          />
        ) : null}

        <div className="form-grid-2">
          <Checkbox
            checked={formState.isEmailConfirmed === "true"}
            id="studentIsEmailConfirmed"
            label="Email potwierdzony"
            onCheckedChange={(checked) => onUpdateField("isEmailConfirmed", checked ? "true" : "false")}
          />
          <Checkbox
            checked={formState.isUserActive === "true"}
            id="studentIsUserActive"
            label="Konto aktywne"
            onCheckedChange={(checked) => onUpdateField("isUserActive", checked ? "true" : "false")}
          />
        </div>
      </section>

      <section className="editor-section">
        <div className="editor-section-heading">
          <h3>Dane studenta</h3>
          <p>Profil studenta uzywany przez grupy, harmonogram i oceny.</p>
        </div>

        <div className="form-grid-2">
          <Input
            error={validationErrors.studentNumber}
            id="studentNumber"
            label="Numer albumu"
            onValueChange={(value) => onUpdateField("studentNumber", value)}
            value={formState.studentNumber}
          />
          <Input
            error={validationErrors.pesel}
            id="studentPesel"
            label="PESEL"
            onValueChange={(value) => onUpdateField("pesel", value)}
            value={formState.pesel}
          />
          <Input
            error={validationErrors.firstName}
            id="studentFirstName"
            label="Imie"
            onValueChange={(value) => onUpdateField("firstName", value)}
            value={formState.firstName}
          />
          <Input
            id="studentMiddleName"
            label="Drugie imie"
            onValueChange={(value) => onUpdateField("middleName", value)}
            value={formState.middleName}
          />
          <Input
            error={validationErrors.lastName}
            id="studentLastName"
            label="Nazwisko"
            onValueChange={(value) => onUpdateField("lastName", value)}
            value={formState.lastName}
          />
          <Input
            id="studentBirthDate"
            label="Data urodzenia"
            onValueChange={(value) => onUpdateField("birthDate", value)}
            type="date"
            value={formState.birthDate}
          />
        </div>

        <div className="form-grid-2">
          <Input
            id="studentContactPhoneNumber"
            label="Telefon kontaktowy"
            onValueChange={(value) => onUpdateField("contactPhoneNumber", value)}
            value={formState.contactPhoneNumber}
          />
          <Input
            id="studentContactEmail"
            label="E-mail kontaktowy"
            onValueChange={(value) => onUpdateField("contactEmail", value)}
            value={formState.contactEmail}
          />
        </div>

        <div className="form-grid-2">
          <Select
            id="studentStudyMode"
            label="Tryb studiow"
            onValueChange={(value) => onUpdateField("studyMode", value)}
            value={formState.studyMode}
          >
            <option value="1">Stacjonarnie</option>
            <option value="2">Online</option>
          </Select>
          <Select
            id="studentStatus"
            label="Status"
            onValueChange={(value) => onUpdateField("status", value)}
            value={formState.status}
          >
            <option value="1">Aktywny</option>
            <option value="2">Nieaktywny</option>
            <option value="3">Zawieszony</option>
            <option value="4">Absolwent</option>
            <option value="5">Rezygnacja</option>
          </Select>
          <Input
            error={validationErrors.currentSemesterNumber}
            id="studentCurrentSemester"
            label="Aktualny semestr"
            min="1"
            onValueChange={(value) => onUpdateField("currentSemesterNumber", value)}
            type="number"
            value={formState.currentSemesterNumber}
          />
          {formState.id !== null ? (
            <Select
              id="studentPrimaryStudyPlan"
              label="Plan studiów (główny)"
              onValueChange={(value) => onUpdateField("primaryStudyPlanId", value)}
              value={formState.primaryStudyPlanId}
            >
              <option value="">Brak</option>
              {studyPlanOptions.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </Select>
          ) : null}
        </div>

        <TextArea
          id="studentNotes"
          label="Notatki"
          onValueChange={(value) => onUpdateField("notes", value)}
          rows={3}
          value={formState.notes}
        />
      </section>

      {formState.id !== null ? (
        <StudentFinancialSection studentId={formState.id} plans={studyPlanOptions} />
      ) : null}

      <div className="editor-footer-actions">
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
