import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Input from "@/components/ui/Input";
import Pagination from "@/components/common/Pagination";
import CourseGroupMemberPickerModal from "@/features/course-groups/components/CourseGroupMemberPickerModal";
import CourseStudentGroupPickerModal from "@/features/course-groups/components/CourseStudentGroupPickerModal";
import CourseFilterModal from "@/features/courses/components/CourseFilterModal";
import type {
  CourseGroupMemberListItem,
  CourseGroupMemberPickerItem,
} from "@/features/course-groups/types/courseGroup";
import type {
  CourseGroupFormState,
  EditableCourseGroupField,
} from "@/features/course-groups/types/courseGroupForm";
import type { CourseListItem } from "@/features/courses/types/course";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";

const MEMBER_PAGE_SIZE = 40;

interface CourseGroupFormProps {
  courses: CourseListItem[];
  formState: CourseGroupFormState;
  isCreating: boolean;
  isSaving: boolean;
  memberPickerItems: CourseGroupMemberPickerItem[];
  members: CourseGroupMemberListItem[];
  onAddMember: (memberKey: string) => void;
  onCancel: () => void;
  onDelete: () => void;
  onDeleteMember: (memberId: number) => void;
  onSave: () => void;
  onUpdateField: (field: EditableCourseGroupField, value: string | string[]) => void;
  selectedMemberKey: string;
  setSelectedMemberKey: (value: string) => void;
  studentGroups: StudentGroupListItem[];
  validationErrors: Record<string, string>;
}

export default function CourseGroupForm({
  courses,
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
  selectedMemberKey,
  setSelectedMemberKey,
  studentGroups,
  validationErrors,
}: CourseGroupFormProps) {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isStudentGroupModalOpen, setIsStudentGroupModalOpen] = useState(false);
  const [isMemberPickerOpen, setIsMemberPickerOpen] = useState(false);
  const [memberPage, setMemberPage] = useState(1);
  const [memberSearchText, setMemberSearchText] = useState("");
  const [highlightedMemberKeys, setHighlightedMemberKeys] = useState<string[]>([]);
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

  const getMemberKey = (member: Pick<CourseGroupMemberListItem | CourseGroupMemberPickerItem, "studentProfileId" | "userId">) =>
    member.studentProfileId !== null ? `student:${member.studentProfileId}` : `user:${member.userId}`;
  const assignedMemberKeys = new Set(members.map(getMemberKey));
  const availableMembers = memberPickerItems.filter(
    (item) => !item.isAlreadyInCourseGroup && !assignedMemberKeys.has(getMemberKey(item))
  );
  const selectedStudentGroups = formState.studentGroupIds
    .map((id) => studentGroups.find((group) => String(group.id) === id))
    .filter((group): group is StudentGroupListItem => Boolean(group));
  const selectedCourse = courses.find((course) => String(course.id) === formState.courseId);
  const selectedCourseLabel = selectedCourse
    ? `${selectedCourse.code} | ${selectedCourse.subjectCode} - ${selectedCourse.subjectTitle}`
    : "Wybierz kurs";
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

  const removeStudentGroup = (studentGroupId: number) => {
    onUpdateField(
      "studentGroupIds",
      formState.studentGroupIds.filter((id) => id !== String(studentGroupId))
    );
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
            <strong>{selectedStudentGroups.length}</strong>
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

        <CourseFilterModal
          courses={courses}
          isOpen={isCourseModalOpen}
          onClose={() => setIsCourseModalOpen(false)}
          onSelectCourseId={(value) => onUpdateField("courseId", value)}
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
          <p>{selectedStudentGroups.length} przypisanych grup.</p>
        </div>

        {selectedStudentGroups.length === 0 ? (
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
                {selectedStudentGroups.map((group) => (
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
            disabled={isSaving || studentGroups.length === 0}
          >
            Wybierz grupy studentow
          </Button>
        </div>
      </section>

      <CourseStudentGroupPickerModal
        isOpen={isStudentGroupModalOpen}
        onApply={(studentGroupIds) => onUpdateField("studentGroupIds", studentGroupIds)}
        onClose={() => setIsStudentGroupModalOpen(false)}
        selectedStudentGroupIds={formState.studentGroupIds}
        studentGroups={studentGroups}
      />

      <section className="editor-section">
        <div className="editor-section-heading editor-section-heading-row">
          <div>
            <h3>Czlonkowie kursu</h3>
            <p>{members.length} przypisanych osob. Zmiany na tej liscie zapisza sie po kliknieciu Zapisz.</p>
          </div>

          {members.length > 0 ? (
            <Input
              aria-label="Szukaj czlonka po imieniu lub nazwisku"
              className="member-heading-search-input"
              id="courseGroupMemberSearch"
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

        <CourseGroupMemberPickerModal
          isOpen={isMemberPickerOpen}
          onClose={() => setIsMemberPickerOpen(false)}
          onSelectMemberKey={(memberKey) => {
            setSelectedMemberKey(memberKey);
            onAddMember(memberKey);
            setMemberSearchText("");
            setMemberPage(Math.max(1, Math.ceil((members.length + 1) / MEMBER_PAGE_SIZE)));
            highlightAddedMember(memberKey);
          }}
          selectedMemberKey={selectedMemberKey}
          members={availableMembers}
        />

        {members.length === 0 ? (
          <div className="empty-box">Brak czlonkow grupy kursu.</div>
        ) : (
          <div className="entity-table-wrapper">
            {filteredMembers.length === 0 ? (
              <div className="empty-box">Brak czlonkow pasujacych do filtra.</div>
            ) : (
              <>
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
                    {pagedMembers.map((member) => (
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
                  currentPage={safeMemberPage}
                  onPageChange={setMemberPage}
                  pageSize={MEMBER_PAGE_SIZE}
                  totalItems={filteredMembers.length}
                  totalPages={totalMemberPages}
                />
              </>
            )}
          </div>
        )}

        <div className="actions-row">
          <Button
            variant="secondary"
            onClick={() => setIsMemberPickerOpen(true)}
            disabled={isSaving || !formState.courseId || availableMembers.length === 0}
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
      <FormStatusMessage />
    </div>
  );
}
