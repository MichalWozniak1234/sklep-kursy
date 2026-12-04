import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Pagination from "@/components/common/Pagination";
import CourseGroupMemberPickerModal from "@/features/course-groups/components/CourseGroupMemberPickerModal";
import CourseStudentGroupPickerModal from "@/features/course-groups/components/CourseStudentGroupPickerModal";
import CoursePickerModal from "@/features/courses/components/CoursePickerModal";
import type {
  CourseGroupMemberListItem,
  CourseGroupMemberPickerItem,
} from "@/features/course-groups/types/courseGroup";
import type {
  CourseGroupFormState,
  EditableCourseGroupField,
} from "@/features/course-groups/types/courseGroupForm";
import { formatCourseOptionLabel, type CourseListItem } from "@/features/courses/types/course";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import { DEFAULT_PAGE_SIZE } from "@/types/paging";

interface CourseGroupFormProps {
  assignedMemberKeys: string[];
  detailsCourseLabel: string;
  formState: CourseGroupFormState;
  isCreating: boolean;
  isLoadingMembers: boolean;
  isSaving: boolean;
  linkedStudentGroups: StudentGroupListItem[];
  memberCount: number;
  memberPage: number;
  memberSearchText: string;
  memberTotalCount: number;
  memberTotalPages: number;
  members: CourseGroupMemberListItem[];
  onAddMember: (member: CourseGroupMemberPickerItem) => void;
  onApplyStudentGroups: (studentGroups: StudentGroupListItem[]) => void;
  onCancel: () => void;
  onDelete: () => void;
  onDeleteMember: (memberId: number) => void;
  onMemberPageChange: (page: number) => void;
  onMemberSearchTextChange: (value: string) => void;
  onSave: () => void;
  onUpdateField: (field: EditableCourseGroupField, value: string | string[]) => void;
  selectedMemberKey: string;
  setSelectedMemberKey: (value: string) => void;
  validationErrors: Record<string, string>;
}

export default function CourseGroupForm({
  assignedMemberKeys,
  detailsCourseLabel,
  formState,
  isCreating,
  isLoadingMembers,
  isSaving,
  linkedStudentGroups,
  memberCount,
  memberPage,
  memberSearchText,
  memberTotalCount,
  memberTotalPages,
  members,
  onAddMember,
  onApplyStudentGroups,
  onCancel,
  onDelete,
  onDeleteMember,
  onMemberPageChange,
  onMemberSearchTextChange,
  onSave,
  onUpdateField,
  selectedMemberKey,
  setSelectedMemberKey,
  validationErrors,
}: CourseGroupFormProps) {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [pickedCourse, setPickedCourse] = useState<CourseListItem | null>(null);
  const [isStudentGroupModalOpen, setIsStudentGroupModalOpen] = useState(false);
  const [isMemberPickerOpen, setIsMemberPickerOpen] = useState(false);
  const [highlightedMemberKeys, setHighlightedMemberKeys] = useState<string[]>([]);
  const highlightTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      highlightTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  useEffect(() => {
    setPickedCourse(null);
  }, [formState.id]);

  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const getMemberKey = (member: Pick<CourseGroupMemberListItem | CourseGroupMemberPickerItem, "studentProfileId" | "userId">) =>
    member.studentProfileId !== null ? `student:${member.studentProfileId}` : `user:${member.userId}`;
  const selectedCourseLabel = pickedCourse
    ? formatCourseOptionLabel(pickedCourse)
    : detailsCourseLabel || (formState.courseId ? "Wybrany kurs" : "Wybierz kurs");

  const removeStudentGroup = (studentGroupId: number) => {
    onApplyStudentGroups(linkedStudentGroups.filter((group) => group.id !== studentGroupId));
  };

  const highlightAddedMember = (memberKey: string) => {
    setHighlightedMemberKeys((current) =>
      current.includes(memberKey) ? current : [...current, memberKey]
    );

    const timeoutId = window.setTimeout(() => {
      setHighlightedMemberKeys((current) => current.filter((id) => id !== memberKey));
    }, 3000);

    highlightTimeoutsRef.current.push(timeoutId);
  };

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Grupa kursu</p>
          <h2 className="entity-editor-title">{formState.name || "Nowa grupa kursu"}</h2>
          <p>{selectedCourseLabel}</p>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Grupy</span>
            <strong>{linkedStudentGroups.length}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Czlonkowie</span>
            <strong>{memberCount}</strong>
          </div>
        </div>
      </div>

      <section className="editor-section">
        <div className="editor-section-heading">
          <h3>Dane podstawowe</h3>
          <p>Kurs, nazwa i status grupy kursu.</p>
        </div>

        <div className={`field ${validationErrors.courseId ? "field-has-error" : ""}`}>
          <label htmlFor="courseGroupCourseTrigger">Kurs</label>
          <button
            className={`field-trigger-button ${validationErrors.courseId ? "field-control-error" : ""}`}
            disabled={isSaving}
            id="courseGroupCourseTrigger"
            onClick={() => setIsCourseModalOpen(true)}
            type="button"
          >
            {selectedCourseLabel}
          </button>
          {validationErrors.courseId ? (
            <span className="field-error">{validationErrors.courseId}</span>
          ) : null}
        </div>

        <CoursePickerModal
          isOpen={isCourseModalOpen}
          onClose={() => setIsCourseModalOpen(false)}
          onSelectCourse={(course) => {
            setPickedCourse(course);
            onUpdateField("courseId", course ? String(course.id) : "");
          }}
          selectedCourseId={formState.courseId}
        />

        <div className="form-grid-2">
          <Input
            error={validationErrors.name}
            id="courseGroupName"
            label="Nazwa grupy kursu"
            onValueChange={(value) => onUpdateField("name", value)}
            value={formState.name}
          />
          <Checkbox
            checked={formState.isActive === "true"}
            id="courseGroupIsActive"
            label="Grupa aktywna"
            onCheckedChange={(checked) => onUpdateField("isActive", checked ? "true" : "false")}
          />
        </div>
      </section>

      <section className="editor-section">
        <div className="editor-section-heading">
          <h3>Grupy studentow</h3>
          <p>
            {linkedStudentGroups.length} przypisanych grup. Czlonkowie z tych grup zostana
            zsynchronizowani po zapisaniu.
          </p>
        </div>

        {linkedStudentGroups.length === 0 ? (
          <div className="empty-box">Brak wybranych grup studentow.</div>
        ) : (
          <div className="entity-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Kod</th>
                  <th>Nazwa</th>
                  <th>Akcja</th>
                </tr>
              </thead>
              <tbody>
                {linkedStudentGroups.map((group) => (
                  <tr key={group.id}>
                    <td>{group.code}</td>
                    <td>{group.name}</td>
                    <td>
                      <Button
                        variant="danger"
                        onClick={() => removeStudentGroup(group.id)}
                        disabled={isSaving}
                      >
                        -
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="actions-row">
          <Button
            variant="secondary"
            onClick={() => setIsStudentGroupModalOpen(true)}
            disabled={isSaving}
          >
            Wybierz grupy studentow
          </Button>
        </div>
      </section>

      <CourseStudentGroupPickerModal
        isOpen={isStudentGroupModalOpen}
        onApply={onApplyStudentGroups}
        onClose={() => setIsStudentGroupModalOpen(false)}
        selectedStudentGroups={linkedStudentGroups}
      />

      <section className="editor-section">
        <div className="editor-section-heading editor-section-heading-row">
          <div>
            <h3>Czlonkowie kursu</h3>
            <p>
              {memberCount} przypisanych osob. Zmiany na tej liscie zapisza sie po kliknieciu Zapisz.
            </p>
          </div>

          {formState.id !== null || members.length > 0 ? (
            <Input
              aria-label="Szukaj czlonka po imieniu lub nazwisku"
              className="member-heading-search-input"
              id="courseGroupMemberSearch"
              onValueChange={onMemberSearchTextChange}
              placeholder="Od 3 znakow..."
              type="search"
              value={memberSearchText}
            />
          ) : null}
        </div>

        <CourseGroupMemberPickerModal
          assignedMemberKeys={assignedMemberKeys}
          courseGroupId={formState.id ?? 0}
          courseId={formState.courseId}
          isOpen={isMemberPickerOpen}
          onClose={() => setIsMemberPickerOpen(false)}
          onSelectMember={(member) => {
            const memberKey = getMemberKey(member);
            setSelectedMemberKey(memberKey);
            onAddMember(member);
            highlightAddedMember(memberKey);
          }}
          selectedMemberKey={selectedMemberKey}
        />

        {isLoadingMembers && members.length === 0 ? (
          <div className="empty-box">Ladowanie czlonkow...</div>
        ) : members.length === 0 ? (
          <div className="empty-box">
            {memberSearchText.trim().length >= 3
              ? "Brak czlonkow pasujacych do filtra."
              : "Brak czlonkow grupy kursu."}
          </div>
        ) : (
          <div className="entity-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Album</th>
                  <th>Email</th>
                  <th>Zapis</th>
                  <th>Zrodlo</th>
                  <th>Akcja</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr
                    className={
                      highlightedMemberKeys.includes(getMemberKey(member)) ? "member-row-added" : undefined
                    }
                    key={member.id}
                  >
                    <td>{member.studentFullName || member.userId}</td>
                    <td>{member.studentNumber || "-"}</td>
                    <td>{member.studentEmail}</td>
                    <td>{member.hasEnrollment ? `#${member.enrollmentId}` : "-"}</td>
                    <td>{member.sourceLabel || "Recznie"}</td>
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
              currentPage={memberPage}
              onPageChange={onMemberPageChange}
              pageSize={DEFAULT_PAGE_SIZE}
              totalItems={memberTotalCount}
              totalPages={Math.max(1, memberTotalPages)}
            />
          </div>
        )}

        <div className="actions-row">
          <Button
            variant="secondary"
            onClick={() => setIsMemberPickerOpen(true)}
            disabled={isSaving || !formState.courseId}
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
