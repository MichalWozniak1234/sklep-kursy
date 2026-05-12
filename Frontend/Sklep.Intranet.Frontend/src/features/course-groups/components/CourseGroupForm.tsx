import { useState } from "react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import CourseStudentGroupPickerModal from "@/features/course-groups/components/CourseStudentGroupPickerModal";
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

interface CourseGroupFormProps {
  courses: CourseListItem[];
  formState: CourseGroupFormState;
  isCreating: boolean;
  isSaving: boolean;
  memberPickerItems: CourseGroupMemberPickerItem[];
  members: CourseGroupMemberListItem[];
  onAddMember: (userId: string) => void;
  onCancel: () => void;
  onDelete: () => void;
  onDeleteMember: (memberId: number) => void;
  onSave: () => void;
  onUpdateField: (field: EditableCourseGroupField, value: string | string[]) => void;
  selectedUserId: string;
  setSelectedUserId: (value: string) => void;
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
  selectedUserId,
  setSelectedUserId,
  studentGroups,
  validationErrors,
}: CourseGroupFormProps) {
  const [isStudentGroupModalOpen, setIsStudentGroupModalOpen] = useState(false);

  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const availableMembers = memberPickerItems.filter((item) => !item.isAlreadyInCourseGroup);
  const selectedStudentGroups = formState.studentGroupIds
    .map((id) => studentGroups.find((group) => String(group.id) === id))
    .filter((group): group is StudentGroupListItem => Boolean(group));
  const selectedCourse = courses.find((course) => String(course.id) === formState.courseId);
  const selectedCourseLabel = selectedCourse
    ? `${selectedCourse.code} | ${selectedCourse.subjectCode} - ${selectedCourse.subjectTitle}`
    : "Wybierz kurs";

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

        <Select
          error={validationErrors.courseId}
          id="courseGroupCourseId"
          label="Kurs"
          onValueChange={(value) => onUpdateField("courseId", value)}
          value={formState.courseId}
        >
          <option value="">Wybierz kurs</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} | {course.subjectCode} - {course.subjectTitle}
            </option>
          ))}
        </Select>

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
                </tr>
              </thead>
              <tbody>
                {selectedStudentGroups.map((group) => (
                  <tr key={group.id}>
                    <td>{group.code}</td>
                    <td>{group.name}</td>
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

      {formState.id !== null ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Czlonkowie kursu</h3>
            <p>{members.length} przypisanych uzytkownikow. Zapis dodaje czlonkow z zaznaczonych grup i usuwa tych z odznaczonych grup.</p>
          </div>

          <div className="actions-row">
            <Select id="courseGroupMemberPicker" onValueChange={setSelectedUserId} value={selectedUserId}>
              <option value="">Wybierz uzytkownika</option>
              {availableMembers.map((item) => (
                <option key={item.userId} value={item.userId}>
                  {item.studentFullName || item.studentEmail} | {item.studentEmail}
                  {item.hasEnrollmentForCourse ? " | zapis" : ""}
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
            <div className="empty-box">Brak czlonkow grupy kursu.</div>
          ) : (
            <div className="entity-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Zapis</th>
                    <th>Zrodlo</th>
                    <th>Akcja</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id}>
                      <td>{member.studentFullName || member.userId}</td>
                      <td>{member.studentEmail}</td>
                      <td>{member.hasEnrollment ? `#${member.enrollmentId}` : "-"}</td>
                      <td>{member.importedFromStudentGroup ? "Grupa studentow" : "Recznie/zakup"}</td>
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
