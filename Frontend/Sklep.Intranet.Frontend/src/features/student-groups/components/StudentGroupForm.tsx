import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import TextArea from "@/components/ui/TextArea";
import type {
  StudentGroupMemberListItem,
  StudentGroupMemberPickerItem,
} from "@/features/student-groups/types/studentGroup";
import type {
  EditableStudentGroupField,
  StudentGroupFormState,
} from "@/features/student-groups/types/studentGroupForm";

interface StudentGroupFormProps {
  formState: StudentGroupFormState;
  isCreating: boolean;
  isSaving: boolean;
  memberPickerItems: StudentGroupMemberPickerItem[];
  members: StudentGroupMemberListItem[];
  onAddMember: (userId: string) => void;
  onCancel: () => void;
  onDelete: () => void;
  onDeleteMember: (memberId: number) => void;
  onSave: () => void;
  onUpdateField: (field: EditableStudentGroupField, value: string) => void;
  selectedUserId: string;
  setSelectedUserId: (value: string) => void;
  validationErrors: Record<string, string>;
}

export default function StudentGroupForm({
  formState,
  isCreating,
  isSaving,
  memberPickerItems,
  members,
  onAddMember,
  onCancel,
  onDelete,
  onDeleteMember,
  onSave,
  onUpdateField,
  selectedUserId,
  setSelectedUserId,
  validationErrors,
}: StudentGroupFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const availablePickerItems = memberPickerItems.filter((item) => !item.isAlreadyInGroup);

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Grupa studentow</p>
          <h2 className="entity-editor-title">{formState.code || "Nowa grupa"}</h2>
          <p>{formState.name || "Uzupelnij kod, nazwe i semestr grupy."}</p>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Semestr</span>
            <strong>{formState.currentSemesterNumber || "-"}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Czlonkowie</span>
            <strong>{members.length}</strong>
          </div>
        </div>
      </div>

      <section className="editor-section">
        <div className="editor-section-heading">
          <h3>Dane podstawowe</h3>
          <p>Kod, nazwa, semestr i status grupy studentow.</p>
        </div>

        <div className="form-grid-2">
          <Input
            error={validationErrors.code}
            id="studentGroupCode"
            label="Kod"
            onValueChange={(value) => onUpdateField("code", value)}
            value={formState.code}
          />
          <Input
            error={validationErrors.name}
            id="studentGroupName"
            label="Nazwa"
            onValueChange={(value) => onUpdateField("name", value)}
            value={formState.name}
          />
        </div>

        <div className="form-grid-2">
          <Input
            error={validationErrors.currentSemesterNumber}
            id="studentGroupCurrentSemesterNumber"
            label="Aktualny semestr"
            min="1"
            onValueChange={(value) => onUpdateField("currentSemesterNumber", value)}
            type="number"
            value={formState.currentSemesterNumber}
          />
          <Checkbox
            checked={formState.isActive === "true"}
            id="studentGroupIsActive"
            label="Grupa aktywna"
            onCheckedChange={(checked) => onUpdateField("isActive", checked ? "true" : "false")}
          />
        </div>

        <TextArea
          id="studentGroupNotes"
          label="Notatki"
          onValueChange={(value) => onUpdateField("notes", value)}
          rows={3}
          value={formState.notes}
        />
      </section>

      {formState.id !== null ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Czlonkowie grupy</h3>
            <p>{members.length} przypisanych uzytkownikow.</p>
          </div>

          <div className="actions-row">
            <Select
              id="studentGroupMemberPicker"
              onValueChange={setSelectedUserId}
              value={selectedUserId}
            >
              <option value="">Wybierz uzytkownika</option>
              {availablePickerItems.map((item) => (
                <option key={item.userId} value={item.userId}>
                  {item.studentFullName || item.studentEmail} | {item.studentEmail}
                </option>
              ))}
            </Select>
            <Button
              variant="secondary"
              onClick={() => onAddMember(selectedUserId)}
              disabled={isSaving || !selectedUserId}
            >
              Dodaj
            </Button>
          </div>

          {members.length === 0 ? (
            <div className="empty-box">Brak czlonkow grupy.</div>
          ) : (
            <div className="entity-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Akcja</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id}>
                      <td>{member.studentFullName || member.userId}</td>
                      <td>{member.studentEmail}</td>
                      <td>{member.isActive ? "Aktywny" : "Nieaktywny"}</td>
                      <td>
                        <Button
                          variant="danger"
                          onClick={() => onDeleteMember(member.id)}
                          disabled={isSaving}
                        >
                          Usun
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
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
      <FormStatusMessage />
    </div>
  );
}
