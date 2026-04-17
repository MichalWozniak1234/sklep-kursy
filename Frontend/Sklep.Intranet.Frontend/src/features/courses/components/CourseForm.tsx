import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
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
}: CourseFormProps) {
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
            <strong>{formState.semesterName || "-"}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Godziny</span>
            <strong>{formState.totalDurationHours || "0"}</strong>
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
            <Select
              id="courseSubjectId"
              label="Przedmiot"
              onValueChange={(value) => onUpdateField("subjectId", value)}
              value={formState.subjectId}
            >
              <option value="">Wybierz przedmiot</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.code} - {subject.title}
                </option>
              ))}
            </Select>

            <Select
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
            <Input
              id="courseCode"
              label="Kod kursu"
              onValueChange={(value) => onUpdateField("code", value)}
              value={formState.code}
            />
            <Select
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
              id="coursePrice"
              label="Cena"
              min="0"
              onValueChange={(value) => onUpdateField("price", value)}
              step="0.01"
              type="number"
              value={formState.price}
            />
            <Input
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
              id="courseStartDate"
              label="Data rozpoczecia"
              onValueChange={(value) => onUpdateField("startDate", value)}
              type="date"
              value={formState.startDate}
            />
            <Input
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

                    <Select
                      id={`courseDeliveryLecturer-${index}`}
                      label="Prowadzacy"
                      onValueChange={(value) => onUpdateDeliveryField(index, "lecturerId", value)}
                      value={delivery.lecturerId}
                    >
                      <option value="">Bez przypisania</option>
                      {lecturers.map((lecturer) => (
                        <option key={lecturer.id} value={lecturer.id}>
                          {lecturer.fullName}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <Input
                    id={`courseDeliveryDuration-${index}`}
                    label="Liczba godzin"
                    min="0.5"
                    onValueChange={(value) => onUpdateDeliveryField(index, "durationHours", value)}
                    step="0.5"
                    type="number"
                    value={delivery.durationHours}
                  />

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
              <strong>{formState.subjectDisplayName || "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Semestr</span>
              <strong>{formState.semesterName || "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Prowadzacy glowny</span>
              <strong>{formState.mainLecturerFullName || "-"}</strong>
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
