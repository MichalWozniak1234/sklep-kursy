import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Course } from "@/features/courses/types/course";
import {
  courseEditionStatusOptions,
  type CourseEditionFormState,
  type EditableCourseEditionField,
} from "@/features/course-editions/types/courseEditionForm";
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import type { Semester } from "@/features/semesters/types/semester";

interface CourseEditionFormProps {
  courses: Course[];
  semesters: Semester[];
  lecturers: Lecturer[];
  formState: CourseEditionFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onUpdateField: (field: EditableCourseEditionField, value: string) => void;
}

export default function CourseEditionForm({
  courses,
  semesters,
  lecturers,
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onUpdateField,
}: CourseEditionFormProps) {
  if (formState.id === null && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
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

      <div className="form-grid-2">
        <Input
          id="courseEditionTotalDuration"
          label="Laczny czas (min)"
          onValueChange={(value) => onUpdateField("totalDurationMinutes", value)}
          value={formState.totalDurationMinutes}
        />

        <Input
          id="courseEditionLectureDuration"
          label="Wyklady (min)"
          onValueChange={(value) => onUpdateField("lectureDurationMinutes", value)}
          value={formState.lectureDurationMinutes}
        />
      </div>

      <div className="form-grid-2">
        <Input
          id="courseEditionExerciseDuration"
          label="Cwiczenia (min)"
          onValueChange={(value) => onUpdateField("exerciseDurationMinutes", value)}
          value={formState.exerciseDurationMinutes}
        />

        <Input
          id="courseEditionProjectDuration"
          label="Projekt (min)"
          onValueChange={(value) => onUpdateField("projectDurationMinutes", value)}
          value={formState.projectDurationMinutes}
        />
      </div>

      {formState.id !== null ? (
        <div className="form-grid-3-xl">
          <Input label="Spotkania" readOnly value={formState.meetingCount} />
          <Input label="Pozycje zamowien" readOnly value={formState.orderItemCount} />
          <Input label="Zapisy" readOnly value={formState.enrollmentCount} />
        </div>
      ) : null}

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
    </div>
  );
}
