import FormStatusMessage from "@/components/common/FormStatusMessage";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import RichTextField from "@/components/ui/RichTextField";
import Select from "@/components/ui/Select";
import type { LecturerTitle } from "@/features/lecturer-titles/types/lecturerTitle";
import type {
  EditableLecturerField,
  LecturerFormState,
} from "@/features/lecturers/types/lecturerForm";

interface LecturerFormProps {
  formState: LecturerFormState;
  isCreating: boolean;
  isSaving: boolean;
  lecturerTitles: LecturerTitle[];
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: EditableLecturerField, value: string) => void;
  validationErrors: Record<string, string>;
}

export default function LecturerForm({
  formState,
  isCreating,
  isSaving,
  lecturerTitles,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
  validationErrors,
}: LecturerFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Select
        id="lecturerTitleId"
        label="Tytul"
        onValueChange={(value) => onUpdateField("lecturerTitleId", value)}
        value={formState.lecturerTitleId}
      >
        <option value="">Brak tytulu</option>
        {lecturerTitles.map((lecturerTitle) => (
          <option key={lecturerTitle.id} value={lecturerTitle.id}>
            {lecturerTitle.name}
          </option>
        ))}
      </Select>

      <Input
        error={validationErrors.firstName}
        id="firstName"
        label="Imie"
        onValueChange={(value) => onUpdateField("firstName", value)}
        value={formState.firstName}
      />

      <Input
        error={validationErrors.lastName}
        id="lastName"
        label="Nazwisko"
        onValueChange={(value) => onUpdateField("lastName", value)}
        value={formState.lastName}
      />

      <Input
        error={validationErrors.email}
        id="lecturerEmail"
        label="E-mail"
        onValueChange={(value) => onUpdateField("email", value)}
        type="email"
        value={formState.email}
      />

      <Input
        error={validationErrors.phoneNumber}
        id="lecturerPhoneNumber"
        label="Telefon"
        onValueChange={(value) => onUpdateField("phoneNumber", value)}
        value={formState.phoneNumber}
      />

      <RichTextField
        emojiOptions={["📘", "🧠", "✅", "✨", "📌", "🛠️", "💡", "🎯"]}
        id="lecturerBiography"
        label="Sylwetka wykladowcy"
        onValueChange={(value) => onUpdateField("biography", value)}
        rows={10}
        toolbarPosition="bottom"
        value={formState.biography}
        variant="notes"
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
