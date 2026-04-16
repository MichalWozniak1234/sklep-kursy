import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { CourseEdition } from "@/features/course-editions/types/courseEdition";
import type { Course } from "@/features/courses/types/course";
import {
  courseEditionStatusOptions,
  type CourseEditionTab,
  type CourseEditionFormState,
  type EditableCourseEditionField,
} from "@/features/course-editions/types/courseEditionForm";
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import type { Semester } from "@/features/semesters/types/semester";
import { formatDateTime, formatMoney } from "@/utils/format";

interface CourseEditionFormProps {
  activeTab: CourseEditionTab;
  courses: Course[];
  semesters: Semester[];
  lecturers: Lecturer[];
  formState: CourseEditionFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onTabChange: (tab: CourseEditionTab) => void;
  onUpdateField: (field: EditableCourseEditionField, value: string) => void;
  selectedCourseEdition: CourseEdition | null;
}

const tabs: { key: CourseEditionTab; label: string }[] = [
  { key: "details", label: "Podstawowe" },
  { key: "organization", label: "Organizacja" },
  { key: "summary", label: "Podsumowanie" },
];

export default function CourseEditionForm({
  activeTab,
  courses,
  semesters,
  lecturers,
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onTabChange,
  onUpdateField,
  selectedCourseEdition,
}: CourseEditionFormProps) {
  if (!selectedCourseEdition && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const currentCourse = courses.find((course) => course.id === Number(formState.courseId));
  const currentSemester = semesters.find(
    (semester) => semester.id === Number(formState.semesterId)
  );
  const currentMainLecturer = lecturers.find(
    (lecturer) => lecturer.id === Number(formState.mainLecturerId)
  );
  const currentExerciseLecturer = lecturers.find(
    (lecturer) => lecturer.id === Number(formState.exerciseLecturerId)
  );
  const currentProjectSupervisor = lecturers.find(
    (lecturer) => lecturer.id === Number(formState.projectSupervisorId)
  );

  const currentCourseDisplayName = currentCourse
    ? `${currentCourse.code} - ${currentCourse.title}`
    : formState.courseDisplayName || "Nowe wydanie kursu";
  const currentSemesterName = currentSemester?.name ?? (formState.semesterName || "-");
  const currentMainLecturerFullName =
    currentMainLecturer?.fullName ?? (formState.mainLecturerFullName || "-");
  const currentExerciseLecturerFullName =
    currentExerciseLecturer?.fullName ?? (formState.exerciseLecturerFullName || "-");
  const currentProjectSupervisorFullName =
    currentProjectSupervisor?.fullName ?? (formState.projectSupervisorFullName || "-");
  const currentStatusLabel =
    courseEditionStatusOptions.find((option) => option.value === formState.status)?.label ??
    "-";

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Wydanie kursu</p>
          <h2 className="entity-editor-title">{currentCourseDisplayName}</h2>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Status</span>
            <strong>{currentStatusLabel}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Semestr</span>
            <strong>{currentSemesterName}</strong>
          </div>
        </div>
      </div>

      <div className="editor-tabs" role="tablist" aria-label="Sekcje wydania kursu">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`editor-tab ${activeTab === tab.key ? "is-active" : ""}`}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "details" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Dane podstawowe</h3>
            <p>Powiazanie z kursem, semestrem oraz parametry oferty.</p>
          </div>

          <div className="form-grid-2">
            <Select
              id="courseEditionCourseId"
              label="Kurs"
              onValueChange={(value) => onUpdateField("courseId", value)}
              value={formState.courseId}
            >
              <option value="">Wybierz kurs</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.title}
                </option>
              ))}
            </Select>

            <Select
              id="courseEditionSemesterId"
              label="Semestr"
              onValueChange={(value) => onUpdateField("semesterId", value)}
              value={formState.semesterId}
            >
              <option value="">Wybierz semestr</option>
              {semesters.map((semester) => (
                <option key={semester.id} value={semester.id}>
                  {semester.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="form-grid-2">
            <Input
              id="courseEditionEditionCode"
              label="Kod wydania"
              onValueChange={(value) => onUpdateField("editionCode", value)}
              value={formState.editionCode}
            />

            <Select
              id="courseEditionStatus"
              label="Status"
              onValueChange={(value) => onUpdateField("status", value)}
              value={formState.status}
            >
              {courseEditionStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="form-grid-2">
            <Select
              id="courseEditionIsActive"
              label="Aktywne"
              onValueChange={(value) => onUpdateField("isActive", value)}
              value={formState.isActive}
            >
              <option value="true">Tak</option>
              <option value="false">Nie</option>
            </Select>

            <Input
              id="courseEditionPrice"
              label="Cena"
              onValueChange={(value) => onUpdateField("price", value)}
              value={formState.price}
            />
          </div>

          <div className="form-grid-2">
            <Input
              id="courseEditionCapacity"
              label="Limit miejsc"
              onValueChange={(value) => onUpdateField("capacity", value)}
              value={formState.capacity}
            />

            <Input
              id="courseEditionDeliveryMode"
              label="Tryb"
              onValueChange={(value) => onUpdateField("defaultDeliveryMode", value)}
              value={formState.defaultDeliveryMode}
            />
          </div>

          <div className="form-grid-3-xl">
            <Select
              id="courseEditionIsCertified"
              label="Certyfikat"
              onValueChange={(value) => onUpdateField("isCertified", value)}
              value={formState.isCertified}
            >
              <option value="false">Nie</option>
              <option value="true">Tak</option>
            </Select>

            <Select
              id="courseEditionIsTranscriptAvailable"
              label="Transkrypt"
              onValueChange={(value) => onUpdateField("isTranscriptAvailable", value)}
              value={formState.isTranscriptAvailable}
            >
              <option value="false">Nie</option>
              <option value="true">Tak</option>
            </Select>

            <Select
              id="courseEditionIsSubsidized"
              label="Dofinansowanie"
              onValueChange={(value) => onUpdateField("isSubsidized", value)}
              value={formState.isSubsidized}
            >
              <option value="false">Nie</option>
              <option value="true">Tak</option>
            </Select>
          </div>
        </section>
      ) : null}

      {activeTab === "organization" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Organizacja</h3>
            <p>Daty, prowadzacy, tryb zajec i czasy do sylabusa.</p>
          </div>

          <Input
            id="courseEditionLocation"
            label="Lokalizacja"
            onValueChange={(value) => onUpdateField("defaultLocation", value)}
            value={formState.defaultLocation}
          />

          <div className="form-grid-2">
            <Input
              id="courseEditionEnrollmentStartAt"
              label="Start zapisow"
              onValueChange={(value) => onUpdateField("enrollmentStartAt", value)}
              type="datetime-local"
              value={formState.enrollmentStartAt}
            />

            <Input
              id="courseEditionEnrollmentEndAt"
              label="Koniec zapisow"
              onValueChange={(value) => onUpdateField("enrollmentEndAt", value)}
              type="datetime-local"
              value={formState.enrollmentEndAt}
            />
          </div>

          <div className="form-grid-2">
            <Input
              id="courseEditionStartDate"
              label="Data startu"
              onValueChange={(value) => onUpdateField("startDate", value)}
              type="datetime-local"
              value={formState.startDate}
            />

            <Input
              id="courseEditionEndDate"
              label="Data zakonczenia"
              onValueChange={(value) => onUpdateField("endDate", value)}
              type="datetime-local"
              value={formState.endDate}
            />
          </div>

          <div className="form-grid-2">
            <Select
              id="courseEditionMainLecturerId"
              label="Glowny prowadzacy"
              onValueChange={(value) => onUpdateField("mainLecturerId", value)}
              value={formState.mainLecturerId}
            >
              <option value="">Wybierz prowadzacego</option>
              {lecturers.map((lecturer) => (
                <option key={lecturer.id} value={lecturer.id}>
                  {lecturer.fullName}
                </option>
              ))}
            </Select>

            <Select
              id="courseEditionExerciseLecturerId"
              label="Prowadzacy cwiczenia"
              onValueChange={(value) => onUpdateField("exerciseLecturerId", value)}
              value={formState.exerciseLecturerId}
            >
              <option value="">Brak</option>
              {lecturers.map((lecturer) => (
                <option key={lecturer.id} value={lecturer.id}>
                  {lecturer.fullName}
                </option>
              ))}
            </Select>
          </div>

          <Select
            id="courseEditionProjectSupervisorId"
            label="Prowadzacy projekt"
            onValueChange={(value) => onUpdateField("projectSupervisorId", value)}
            value={formState.projectSupervisorId}
          >
            <option value="">Brak</option>
            {lecturers.map((lecturer) => (
              <option key={lecturer.id} value={lecturer.id}>
                {lecturer.fullName}
              </option>
            ))}
          </Select>

          <div className="form-grid-2">
            <Input
              id="courseEditionTotalDuration"
              label="Laczny czas (godz.)"
              min="0"
              onValueChange={(value) => onUpdateField("totalDurationHours", value)}
              step="0.25"
              type="number"
              value={formState.totalDurationHours}
            />

            <Input
              id="courseEditionLectureDuration"
              label="Wyklady (godz.)"
              min="0"
              onValueChange={(value) => onUpdateField("lectureDurationHours", value)}
              step="0.25"
              type="number"
              value={formState.lectureDurationHours}
            />
          </div>

          <div className="form-grid-2">
            <Input
              id="courseEditionExerciseDuration"
              label="Cwiczenia (godz.)"
              min="0"
              onValueChange={(value) => onUpdateField("exerciseDurationHours", value)}
              step="0.25"
              type="number"
              value={formState.exerciseDurationHours}
            />

            <Input
              id="courseEditionProjectDuration"
              label="Projekt (godz.)"
              min="0"
              onValueChange={(value) => onUpdateField("projectDurationHours", value)}
              step="0.25"
              type="number"
              value={formState.projectDurationHours}
            />
          </div>
        </section>
      ) : null}

      {activeTab === "summary" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Podsumowanie</h3>
            <p>Najwazniejsze dane operacyjne i statystyki wydania kursu.</p>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <span>Cena</span>
              <strong>{formatMoney(Number(formState.price || "0"), "zl")}</strong>
            </div>
            <div className="summary-card">
              <span>Spotkania</span>
              <strong>{formState.meetingCount || "0"}</strong>
            </div>
            <div className="summary-card">
              <span>Zapisy</span>
              <strong>{formState.enrollmentCount || "0"}</strong>
            </div>
          </div>

          <div className="form-grid-2">
            <Input label="Kurs" readOnly value={currentCourseDisplayName} />
            <Input label="Semestr" readOnly value={currentSemesterName} />
            <Input
              label="Glowny prowadzacy"
              readOnly
              value={currentMainLecturerFullName}
            />
            <Input
              label="Prowadzacy cwiczenia"
              readOnly
              value={currentExerciseLecturerFullName}
            />
            <Input
              label="Prowadzacy projekt"
              readOnly
              value={currentProjectSupervisorFullName}
            />
            <Input label="Tryb" readOnly value={formState.defaultDeliveryMode || "-"} />
            <Input label="Lokalizacja" readOnly value={formState.defaultLocation || "-"} />
            <Input label="Status" readOnly value={currentStatusLabel} />
            <Input
              label="Start zapisow"
              readOnly
              value={formatDateTime(formState.enrollmentStartAt)}
            />
            <Input
              label="Koniec zapisow"
              readOnly
              value={formatDateTime(formState.enrollmentEndAt)}
            />
            <Input
              label="Laczny czas (godz.)"
              readOnly
              value={formState.totalDurationHours || "0"}
            />
            <Input
              label="Wyklady (godz.)"
              readOnly
              value={formState.lectureDurationHours || "0"}
            />
            <Input
              label="Cwiczenia (godz.)"
              readOnly
              value={formState.exerciseDurationHours || "0"}
            />
            <Input
              label="Projekt (godz.)"
              readOnly
              value={formState.projectDurationHours || "0"}
            />
          </div>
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
    </div>
  );
}
