import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Pagination from "@/components/common/Pagination";
import Select from "@/components/ui/Select";
import TextArea from "@/components/ui/TextArea";
import StudentGroupMemberPickerModal from "@/features/student-groups/components/StudentGroupMemberPickerModal";
import type { StudyPlanListItem } from "@/features/study-plans/types/studyPlan";
import type {
  StudentGroupMemberListItem,
  StudentGroupMemberPickerItem,
} from "@/features/student-groups/types/studentGroup";
import type {
  EditableStudentGroupField,
  StudentGroupFormState,
} from "@/features/student-groups/types/studentGroupForm";

const MEMBER_PAGE_SIZE = 40;

interface StudentGroupFormProps {
  formState: StudentGroupFormState;
  isCreating: boolean;
  isSaving: boolean;
  memberPickerItems: StudentGroupMemberPickerItem[];
  members: StudentGroupMemberListItem[];
  onAddMember: (studentProfileId: number) => void;
  onCancel: () => void;
  onDelete: () => void;
  onDeleteMember: (memberId: number) => void;
  onSave: () => void;
  onUpdateField: (field: EditableStudentGroupField, value: string) => void;
  selectedStudentProfileId: number | null;
  setSelectedStudentProfileId: (value: number | null) => void;
  studyPlanOptions: StudyPlanListItem[];
  specializationOptions: { id: number; name: string }[];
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
  selectedStudentProfileId,
  setSelectedStudentProfileId,
  studyPlanOptions,
  specializationOptions,
  validationErrors,
}: StudentGroupFormProps) {
  const [isMemberPickerOpen, setIsMemberPickerOpen] = useState(false);
  const [memberPage, setMemberPage] = useState(1);
  const [memberSearchText, setMemberSearchText] = useState("");
  const [highlightedStudentProfileIds, setHighlightedStudentProfileIds] = useState<number[]>([]);
  const highlightTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      highlightTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  useEffect(() => {
    setMemberPage(1);
    setMemberSearchText("");
  }, [formState.id]);

  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const assignedStudentProfileIds = new Set(members.map((member) => member.studentProfileId));
  const availablePickerItems = memberPickerItems.filter(
    (item) => !item.isAlreadyInGroup && !assignedStudentProfileIds.has(item.studentProfileId)
  );
  const normalizedMemberSearchText = memberSearchText.trim().toLowerCase();
  const filteredMembers = normalizedMemberSearchText
    ? members.filter((member) =>
        member.studentFullName.toLowerCase().includes(normalizedMemberSearchText)
      )
    : members;
  const totalMemberPages = Math.max(1, Math.ceil(filteredMembers.length / MEMBER_PAGE_SIZE));
  const safeMemberPage = Math.min(Math.max(memberPage, 1), totalMemberPages);
  const memberStartIndex = (safeMemberPage - 1) * MEMBER_PAGE_SIZE;
  const pagedMembers = filteredMembers.slice(memberStartIndex, memberStartIndex + MEMBER_PAGE_SIZE);

  const highlightAddedMember = (studentProfileId: number) => {
    setHighlightedStudentProfileIds((current) =>
      current.includes(studentProfileId) ? current : [...current, studentProfileId]
    );

    const timeoutId = window.setTimeout(() => {
      setHighlightedStudentProfileIds((current) => current.filter((id) => id !== studentProfileId));
    }, 3000);

    highlightTimeoutsRef.current.push(timeoutId);
  };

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

      <section className="editor-section">
        <div className="editor-section-heading">
          <h3>Plan studiów</h3>
          <p>Opcjonalne powiązanie grupy z programem nauczania.</p>
        </div>

        <div className="form-grid-2">
          <Select
            id="studentGroupStudyPlanId"
            label="Plan studiów"
            onValueChange={(value) => onUpdateField("studyPlanId", value)}
            value={formState.studyPlanId}
          >
            <option value="">Brak powiązania</option>
            {studyPlanOptions.map((plan) => (
              <option key={plan.id} value={String(plan.id)}>
                {plan.code} — {plan.name}
              </option>
            ))}
          </Select>
          <Input
            error={validationErrors.fromSemesterNumber}
            id="studentGroupFromSemesterNumber"
            label="Od semestru"
            min="1"
            onValueChange={(value) => onUpdateField("fromSemesterNumber", value)}
            type="number"
            value={formState.fromSemesterNumber}
          />
        </div>

        <Select
          id="studentGroupSpecialization"
          label="Specjalność"
          onValueChange={(value) => onUpdateField("specializationId", value)}
          value={formState.specializationId}
        >
          <option value="">— wybierz —</option>
          {specializationOptions.map((item) => (
            <option key={item.id} value={String(item.id)}>
              {item.name}
            </option>
          ))}
        </Select>
      </section>

      <section className="editor-section">
        <div className="editor-section-heading editor-section-heading-row">
          <div>
            <h3>Czlonkowie grupy</h3>
            <p>{members.length} przypisanych studentow.</p>
          </div>

          {members.length > 0 ? (
            <Input
              aria-label="Szukaj czlonka po imieniu lub nazwisku"
              className="member-heading-search-input"
              id="studentGroupMemberSearch"
              onValueChange={(value) => {
                setMemberSearchText(value);
                setMemberPage(1);
              }}
              placeholder="Szukaj"
              type="search"
              value={memberSearchText}
            />
          ) : null}
        </div>

        <StudentGroupMemberPickerModal
          isOpen={isMemberPickerOpen}
          onClose={() => setIsMemberPickerOpen(false)}
          onSelectStudentProfileId={(studentProfileId) => {
            setSelectedStudentProfileId(studentProfileId);
            onAddMember(studentProfileId);
            setMemberSearchText("");
            setMemberPage(Math.max(1, Math.ceil((members.length + 1) / MEMBER_PAGE_SIZE)));
            highlightAddedMember(studentProfileId);
          }}
          selectedStudentProfileId={selectedStudentProfileId}
          students={availablePickerItems}
        />

        {members.length === 0 ? (
          <div className="empty-box">Brak czlonkow grupy.</div>
        ) : filteredMembers.length === 0 ? (
          <div className="empty-box">Brak czlonkow pasujacych do filtra.</div>
        ) : (
          <div className="entity-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Album</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Akcja</th>
                </tr>
              </thead>
              <tbody>
                {pagedMembers.map((member) => (
                  <tr
                    className={
                      member.studentProfileId !== null &&
                      highlightedStudentProfileIds.includes(member.studentProfileId)
                        ? "member-row-added"
                        : undefined
                    }
                    key={member.id}
                  >
                    <td>{member.studentFullName || member.userId}</td>
                    <td>{member.studentNumber || "-"}</td>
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

            <Pagination
              currentPage={safeMemberPage}
              onPageChange={setMemberPage}
              pageSize={MEMBER_PAGE_SIZE}
              totalItems={filteredMembers.length}
              totalPages={totalMemberPages}
            />
          </div>
        )}

        <div className="actions-row">
          <Button
            variant="secondary"
            disabled={isSaving || availablePickerItems.length === 0}
            onClick={() => setIsMemberPickerOpen(true)}
          >
            Dodaj czlonka
          </Button>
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
            Usun
          </Button>
        ) : null}
      </div>
    </div>
  );
}
