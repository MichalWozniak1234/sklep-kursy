import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import CourseLecturerPickerModal from "@/features/courses/components/CourseLecturerPickerModal";
import CourseSubjectFilterModal from "@/features/courses/components/CourseSubjectFilterModal";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import type { Course } from "@/features/courses/types/course";
import type {
  CourseFormState,
  CourseTab,
  EditableCourseField,
} from "@/features/courses/types/courseForm";
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import type { Semester } from "@/features/semesters/types/semester";
import type { Subject } from "@/features/subjects/types/subject";

interface CourseFormProps {
  activeTab: CourseTab;
  courseDeliveryForms: CourseDeliveryForm[];
  formState: CourseFormState;
  isCreating: boolean;
  isSaving: boolean;
  lecturers: Lecturer[];
  onAddDelivery: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onRemoveDelivery: (index: number) => void;
  onSave: () => void;
  onTabChange: (tab: CourseTab) => void;
  onUpdateDeliveryField: (
    index: number,
    field: "courseDeliveryFormId" | "lecturerId" | "durationHours",
    value: string
  ) => void;
  onUpdateField: (field: EditableCourseField, value: string) => void;
  selectedCourse: Course | null;
  semesters: Semester[];
  subjects: Subject[];
  validationErrors: Record<string, string>;
}

const tabs: { key: CourseTab; label: string }[] = [
  { key: "details", label: "Podstawowe" },
  { key: "organization", label: "Realizacja" },
  { key: "summary", label: "Podsumowanie" },
];

export default function CourseForm({
  activeTab,
  courseDeliveryForms,
  formState,
  isCreating,
  isSaving,
  lecturers,
  onAddDelivery,
  onCancel,
  onDelete,
  onRemoveDelivery,
  onSave,
  onTabChange,
  onUpdateDeliveryField,
  onUpdateField,
  selectedCourse,
  semesters,
  subjects,
  validationErrors,
}: CourseFormProps) {
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [activeLecturerModalIndex, setActiveLecturerModalIndex] = useState<number | null>(null);
  const [isMainLecturerModalOpen, setIsMainLecturerModalOpen] = useState(false);
  const selectedSubjectLabel = useMemo(() => {
    if (formState.subjectId) {
      const match = subjects.find((subject) => String(subject.id) === formState.subjectId);
      if (match) {
        return `${match.code} - ${match.title}`;
      }
    }
    return formState.subjectDisplayName || "Wybierz przedmiot";
  }, [formState.subjectDisplayName, formState.subjectId, subjects]);

  const selectedSemesterLabel = useMemo(() => {
    if (formState.semesterId) {
      const match = semesters.find((semester) => String(semester.id) === formState.semesterId);
      if (match) {
        return match.name;
      }
    }
    return formState.semesterName || "-";
  }, [formState.semesterId, formState.semesterName, semesters]);

  const totalDurationHoursLive = useMemo(() => {
    const totalMinutes = formState.deliveries.reduce((acc, delivery) => {
      const normalized = delivery.durationHours.replace(",", ".").trim();
      const parsed = Number(normalized);
      if (Number.isNaN(parsed) || parsed <= 0) {
        return acc;
      }
      return acc + Math.round(parsed * 60);
    }, 0);

    if (totalMinutes === 0) {
      return "0";
    }

    const decimal = Math.round((totalMinutes / 60) * 10) / 10;
    return `${decimal}`.replace(".", ",");
  }, [formState.deliveries]);

  const selectedMainLecturerLabel = useMemo(() => {
    if (formState.mainLecturerId) {
      const match = lecturers.find(
        (lecturer) => String(lecturer.id) === String(formState.mainLecturerId)
      );
      if (match) {
        return match.fullName;
      }
    }

    return formState.mainLecturerFullName || "Wybierz prowadzącego";
  }, [formState.mainLecturerFullName, formState.mainLecturerId, lecturers]);

  const activeLecturerModalId = useMemo(() => {
    if (activeLecturerModalIndex === null) {
      return "";
    }
    return formState.deliveries[activeLecturerModalIndex]?.lecturerId ?? "";
  }, [activeLecturerModalIndex, formState.deliveries]);

  if (!selectedCourse && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Kurs</p>
          <h2 className="entity-editor-title">{formState.code || "Nowy kurs"}</h2>
          <p>{formState.subjectDisplayName || "Wybierz przedmiot i uzupelnij dane kursu."}</p>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Semestr</span>
            <strong>{selectedSemesterLabel}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Godziny</span>
            <strong>{totalDurationHoursLive}</strong>
          </div>
        </div>
      </div>

      <div className="editor-tabs" role="tablist" aria-label="Sekcje kursu">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`editor-tab ${activeTab === tab.key ? "is-active" : ""}`}
            onClick={() => onTabChange(tab.key)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "details" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Dane podstawowe</h3>
            <p>Przedmiot, semestr, status oraz harmonogram kursu.</p>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="courseSubjectIdTrigger">Przedmiot</label>
              <button
                className={`field-trigger-button ${validationErrors.subjectId ? "field-control-error" : ""}`}
                disabled={isSaving}
                id="courseSubjectIdTrigger"
                onClick={() => setIsSubjectModalOpen(true)}
                type="button"
              >
                {selectedSubjectLabel}
              </button>
              {validationErrors.subjectId ? (
                <span className="field-error">{validationErrors.subjectId}</span>
              ) : null}
            </div>

            <Select
              error={validationErrors.semesterId}
              id="courseSemesterId"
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
            <div className={`field ${validationErrors.mainLecturerId ? "field-has-error" : ""}`}>
              <label htmlFor="courseMainLecturerTrigger">Prowadzący główny</label>
              <button
                className={`field-trigger-button ${validationErrors.mainLecturerId ? "field-control-error" : ""}`}
                disabled={isSaving}
                id="courseMainLecturerTrigger"
                onClick={() => setIsMainLecturerModalOpen(true)}
                type="button"
              >
                {selectedMainLecturerLabel}
              </button>
              {validationErrors.mainLecturerId ? (
                <span className="field-error">{validationErrors.mainLecturerId}</span>
              ) : null}
            </div>
            <div />
          </div>

          <div className="form-grid-2">
            <Input
              error={validationErrors.code}
              id="courseCode"
              label="Kod kursu"
              onValueChange={(value) => onUpdateField("code", value)}
              value={formState.code}
            />
            <Select
              error={validationErrors.status}
              id="courseStatus"
              label="Status"
              onValueChange={(value) => onUpdateField("status", value)}
              value={formState.status}
            >
              <option value="0">Szkic</option>
              <option value="1">Opublikowane</option>
              <option value="2">Zapisy otwarte</option>
              <option value="3">Zapisy zamkniete</option>
              <option value="4">W trakcie</option>
              <option value="5">Zakonczone</option>
              <option value="6">Archiwalne</option>
              <option value="7">Anulowane</option>
            </Select>
          </div>

          <div className="form-grid-2">
            <Input
              error={validationErrors.price}
              id="coursePrice"
              label="Cena"
              min="0"
              onValueChange={(value) => onUpdateField("price", value)}
              step="0.01"
              type="number"
              value={formState.price}
            />
            <Input
              error={validationErrors.capacity}
              id="courseCapacity"
              label="Limit miejsc"
              min="1"
              onValueChange={(value) => onUpdateField("capacity", value)}
              type="number"
              value={formState.capacity}
            />
          </div>

          <div className="form-grid-2">
            <Input
              error={validationErrors.startDate}
              id="courseStartDate"
              label="Data rozpoczecia"
              onValueChange={(value) => onUpdateField("startDate", value)}
              type="date"
              value={formState.startDate}
            />
            <Input
              error={validationErrors.endDate}
              id="courseEndDate"
              label="Data zakonczenia"
              onValueChange={(value) => onUpdateField("endDate", value)}
              type="date"
              value={formState.endDate}
            />
          </div>

          <div className="form-grid-2">
            <Input
              id="courseEnrollmentStartAt"
              label="Start zapisow"
              onValueChange={(value) => onUpdateField("enrollmentStartAt", value)}
              type="datetime-local"
              value={formState.enrollmentStartAt}
            />
            <Input
              id="courseEnrollmentEndAt"
              label="Koniec zapisow"
              onValueChange={(value) => onUpdateField("enrollmentEndAt", value)}
              type="datetime-local"
              value={formState.enrollmentEndAt}
            />
          </div>

          <div className="form-grid-2">
            <Input
              id="courseDefaultLocation"
              label="Domyslna lokalizacja"
              onValueChange={(value) => onUpdateField("defaultLocation", value)}
              value={formState.defaultLocation}
            />
            <Input
              id="courseDefaultDeliveryMode"
              label="Domyslny tryb realizacji"
              onValueChange={(value) => onUpdateField("defaultDeliveryMode", value)}
              value={formState.defaultDeliveryMode}
            />
          </div>

          <Checkbox
            checked={formState.isActive === "true"}
            id="courseIsActive"
            label="Kurs aktywny"
            onCheckedChange={(checked) => onUpdateField("isActive", checked ? "true" : "false")}
          />

          <Checkbox
            checked={formState.isPromoted === "true"}
            id="courseIsPromoted"
            label="Promowany"
            onCheckedChange={(checked) => onUpdateField("isPromoted", checked ? "true" : "false")}
          />
        </section>
      ) : null}

      {activeTab === "organization" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Formy realizacji</h3>
            <p>Dodaj dowolna liczbe form realizacji i uzupelnij liczbe godzin.</p>
          </div>

          <div className="form-grid-2">
            <Checkbox
              checked={formState.isCertified === "true"}
              id="courseIsCertified"
              label="Certyfikowany"
              onCheckedChange={(checked) =>
                onUpdateField("isCertified", checked ? "true" : "false")
              }
            />
            <Checkbox
              checked={formState.isTranscriptAvailable === "true"}
              id="courseIsTranscriptAvailable"
              label="Dostepna transkrypcja"
              onCheckedChange={(checked) =>
                onUpdateField("isTranscriptAvailable", checked ? "true" : "false")
              }
            />
            <Checkbox
              checked={formState.isSubsidized === "true"}
              id="courseIsSubsidized"
              label="Dofinansowany"
              onCheckedChange={(checked) =>
                onUpdateField("isSubsidized", checked ? "true" : "false")
              }
            />
          </div>

          <div className="editor-inline-actions">
            <Button onClick={onAddDelivery}>Dodaj forme realizacji</Button>
          </div>

          {formState.deliveries.length === 0 ? (
            <div className="empty-box">Brak dodanych form realizacji.</div>
          ) : (
            <div className="editor-list">
              {formState.deliveries.map((delivery, index) => (
                <div key={`${delivery.id ?? "new"}-${delivery.sortOrder}`} className="summary-card">
                  <div className="editor-section-heading">
                    <h3>Pozycja {index + 1}</h3>
                    <p>Wybierz forme, prowadzacego oraz liczbe godzin.</p>
                  </div>

                  <div className="form-grid-2">
                    <Select
                      error={validationErrors.deliveries}
                      id={`courseDeliveryForm-${index}`}
                      label="Forma realizacji"
                      onValueChange={(value) =>
                        onUpdateDeliveryField(index, "courseDeliveryFormId", value)
                      }
                      value={delivery.courseDeliveryFormId}
                    >
                      <option value="">Wybierz forme</option>
                      {courseDeliveryForms.map((courseDeliveryForm) => (
                        <option key={courseDeliveryForm.id} value={courseDeliveryForm.id}>
                          {courseDeliveryForm.name}
                        </option>
                      ))}
                    </Select>

                    <Input
                      error={validationErrors.deliveries}
                      id={`courseDeliveryDuration-${index}`}
                      label="Liczba godzin"
                      min="0.5"
                      onValueChange={(value) =>
                        onUpdateDeliveryField(index, "durationHours", value)
                      }
                      step="0.5"
                      type="number"
                      value={delivery.durationHours}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor={`courseDeliveryLecturerTrigger-${index}`}>Prowadzacy</label>
                    <button
                      className="field-trigger-button"
                      disabled={isSaving}
                      id={`courseDeliveryLecturerTrigger-${index}`}
                      onClick={() => setActiveLecturerModalIndex(index)}
                      type="button"
                    >
                      {delivery.lecturerFullName ||
                        lecturers.find((lecturer) => lecturer.id === Number(delivery.lecturerId))
                          ?.fullName ||
                        "Bez przypisania"}
                    </button>
                  </div>

                  {validationErrors.deliveries ? (
                    <span className="field-error">{validationErrors.deliveries}</span>
                  ) : null}

                  <Button variant="secondary" onClick={() => onRemoveDelivery(index)}>
                    Usun pozycje
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "summary" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Podsumowanie</h3>
            <p>Najwazniejsze informacje o kursie i jego realizacji.</p>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <span>Przedmiot</span>
              <strong>{selectedSubjectLabel || "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Semestr</span>
              <strong>{selectedSemesterLabel || "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Prowadzacy glowny</span>
              <strong>{selectedMainLecturerLabel}</strong>
            </div>
            <div className="summary-card">
              <span>Spotkania</span>
              <strong>{formState.meetingCount || "0"}</strong>
            </div>
            <div className="summary-card">
              <span>Pozycje zamowien</span>
              <strong>{formState.orderItemCount || "0"}</strong>
            </div>
            <div className="summary-card">
              <span>Zapisy</span>
              <strong>{formState.enrollmentCount || "0"}</strong>
            </div>
          </div>

          <div className="editor-list">
            {formState.deliveries.map((delivery, index) => (
              <div key={`${delivery.id ?? "summary"}-${index}`} className="summary-card">
                <span>
                  {delivery.courseDeliveryFormName ||
                    courseDeliveryForms.find(
                      (courseDeliveryForm) =>
                        courseDeliveryForm.id === Number(delivery.courseDeliveryFormId)
                    )?.name ||
                    "Forma realizacji"}
                </span>
                <strong>{delivery.durationHours || "0"} godz.</strong>
                <span>
                  {delivery.lecturerFullName ||
                    lecturers.find((lecturer) => lecturer.id === Number(delivery.lecturerId))
                      ?.fullName ||
                    "Bez przypisanego prowadzacego"}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {isSubjectModalOpen ? (
        <CourseSubjectFilterModal
          subjects={subjects}
          isOpen={isSubjectModalOpen}
          onClose={() => setIsSubjectModalOpen(false)}
          onSelectSubjectId={(value) => onUpdateField("subjectId", value)}
          selectedSubjectId={formState.subjectId}
        />
      ) : null}

      {activeLecturerModalIndex !== null ? (
        <CourseLecturerPickerModal
          lecturers={lecturers}
          isOpen
          onClose={() => setActiveLecturerModalIndex(null)}
          onSelectLecturerId={(value) => {
            onUpdateDeliveryField(activeLecturerModalIndex, "lecturerId", value);
          }}
          selectedLecturerId={activeLecturerModalId}
          allowClear
        />
      ) : null}

      {isMainLecturerModalOpen ? (
        <CourseLecturerPickerModal
          lecturers={lecturers}
          isOpen
          onClose={() => setIsMainLecturerModalOpen(false)}
          onSelectLecturerId={(value) => {
            onUpdateField("mainLecturerId", value);
          }}
          selectedLecturerId={formState.mainLecturerId}
          allowClear={false}
        />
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
