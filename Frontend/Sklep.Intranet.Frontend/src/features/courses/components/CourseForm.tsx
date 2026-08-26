import { useMemo, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import CourseImageLibraryPickerModal from "@/features/courses/components/CourseImageLibraryPickerModal";
import CourseLecturerPickerModal from "@/features/courses/components/CourseLecturerPickerModal";
import CourseSubjectFilterModal from "@/features/courses/components/CourseSubjectFilterModal";
import type { Course } from "@/features/courses/types/course";
import type {
  CourseFormState,
  CourseTab,
  EditableCourseField,
} from "@/features/courses/types/courseForm";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import type { Semester } from "@/features/semesters/types/semester";
import type { SubjectCourseSetupItem } from "@/features/subjects/types/subject";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseFormProps {
  activeTab: CourseTab;
  deliveryModes: DeliveryMode[];
  formState: CourseFormState;
  isCreating: boolean;
  isSaving: boolean;
  lecturers: LecturerPickerItem[];
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onTabChange: (tab: CourseTab) => void;
  onAddDeliveryLecturer: (deliveryIndex: number) => void;
  onRemoveDeliveryLecturer: (deliveryIndex: number, lecturerIndex: number) => void;
  onUpdateDeliveryLecturerField: (
    deliveryIndex: number,
    lecturerIndex: number,
    value: string
  ) => void;
  onUpdateField: (field: EditableCourseField, value: string) => void;
  onUploadImage: (file: File) => void;
  onDeleteImage: () => void;
  onLoadImageLibrary: (categoryId?: number | null) => void;
  onSelectImageFromLibrary: (imageId: number) => void;
  onRandomizeImage: () => void;
  onGenerateAiImage: () => void;
  isUploadingImage: boolean;
  isDeletingImage: boolean;
  isGeneratingAiImage: boolean;
  isLoadingImageLibrary: boolean;
  isSelectingImageFromLibrary: boolean;
  isRandomizingImage: boolean;
  imageLibraryItems: CourseImageLibraryItem[];
  imageUploadError: string | null;
  selectedCourse: Course | null;
  semesters: Semester[];
  subjects: SubjectCourseSetupItem[];
  validationErrors: Record<string, string>;
}

const tabs: { key: CourseTab; label: string }[] = [
  { key: "details", label: "Podstawowe" },
  { key: "organization", label: "Realizacja" },
  { key: "summary", label: "Podsumowanie" },
];

export default function CourseForm({
  activeTab,
  deliveryModes,
  formState,
  isCreating,
  isSaving,
  lecturers,
  onCancel,
  onDelete,
  onSave,
  onTabChange,
  onAddDeliveryLecturer,
  onRemoveDeliveryLecturer,
  onUpdateDeliveryLecturerField,
  onUpdateField,
  onUploadImage,
  onDeleteImage,
  onLoadImageLibrary,
  onSelectImageFromLibrary,
  onRandomizeImage,
  onGenerateAiImage,
  isUploadingImage,
  isDeletingImage,
  isGeneratingAiImage,
  isLoadingImageLibrary,
  isSelectingImageFromLibrary,
  isRandomizingImage,
  imageLibraryItems,
  imageUploadError,
  selectedCourse,
  semesters,
  subjects,
  validationErrors,
}: CourseFormProps) {
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isImageLibraryModalOpen, setIsImageLibraryModalOpen] = useState(false);
  const [activeLecturerModalIndex, setActiveLecturerModalIndex] = useState<{
    deliveryIndex: number;
    lecturerIndex: number;
  } | null>(null);
  const [isMainLecturerModalOpen, setIsMainLecturerModalOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const imagePreviewUrl = resolveMediaUrl(formState.imageUrl);
  const selectedSubject = useMemo(
    () => subjects.find((subject) => String(subject.id) === formState.subjectId) ?? null,
    [formState.subjectId, subjects]
  );
  const selectedSubjectLabel = useMemo(() => {
    if (selectedSubject) {
      return `${selectedSubject.code} - ${selectedSubject.title}`;
    }
    return formState.subjectDisplayName || "Wybierz przedmiot";
  }, [formState.subjectDisplayName, selectedSubject]);

  const selectedSemesterLabel = useMemo(() => {
    if (formState.semesterId) {
      const match = semesters.find((semester) => String(semester.id) === formState.semesterId);
      if (match) {
        return match.name;
      }
    }
    return formState.semesterName || "-";
  }, [formState.semesterId, formState.semesterName, semesters]);

  const selectedMainLecturerLabel = useMemo(() => {
    if (formState.mainLecturerId) {
      const match = lecturers.find(
        (lecturer) => String(lecturer.id) === String(formState.mainLecturerId)
      );
      if (match) {
        return match.fullName;
      }
    }

    return formState.mainLecturerFullName || "Wybierz prowadzacego";
  }, [formState.mainLecturerFullName, formState.mainLecturerId, lecturers]);

  const activeLecturerModalId = useMemo(() => {
    if (activeLecturerModalIndex === null) {
      return "";
    }
    return (
      formState.deliveries[activeLecturerModalIndex.deliveryIndex]?.lecturers[
        activeLecturerModalIndex.lecturerIndex
      ]?.lecturerId ?? ""
    );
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
            <span>Godziny dydaktyczne</span>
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
              <label htmlFor="courseMainLecturerTrigger">Opiekun kursu</label>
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
              id="courseSuggestedPrice"
              info='Cena wyliczona automatycznie przez algorytm na podstawie przedmiotu i form realizacji. Finalna cena kursu to wartość w polu "Cena".'
              label="Cena sugerowana"
              readOnly
              suffix="PLN"
              value={formState.suggestedPrice || "0"}
            />
            <Input
              error={validationErrors.price}
              id="coursePrice"
              label="Cena"
              min="0"
              onValueChange={(value) => onUpdateField("price", value)}
              step="0.01"
              suffix="PLN"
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
            <Select
              error={validationErrors.defaultDeliveryModeId}
              id="courseDefaultDeliveryModeId"
              label="Domyślny tryb realizacji"
              onValueChange={(value) => onUpdateField("defaultDeliveryModeId", value)}
              value={formState.defaultDeliveryModeId}
            >
              <option value="">Wybierz tryb</option>
              {deliveryModes.map((mode) => (
                <option key={mode.id} value={mode.id}>
                  {mode.name}
                </option>
              ))}
            </Select>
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

          <div className="form-checkbox-row">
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
          </div>

          <div className="field">
            <label htmlFor="courseImageUpload">Zdjecie kursu (opcjonalnie)</label>
            {imagePreviewUrl ? (
              <img
                alt="Podglad zdjecia kursu"
                className="course-image-preview"
                src={imagePreviewUrl}
                style={{ maxWidth: 240, maxHeight: 160, objectFit: "cover", borderRadius: 8 }}
              />
            ) : null}
            {formState.id ? (
              <>
                <input
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  id="courseImageUpload"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      onUploadImage(file);
                    }
                    event.target.value = "";
                  }}
                  ref={imageInputRef}
                  type="file"
                />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Button
                    disabled={
                      isSaving ||
                      isUploadingImage ||
                      isDeletingImage ||
                      isSelectingImageFromLibrary ||
                      isRandomizingImage ||
                      isGeneratingAiImage
                    }
                    onClick={() => imageInputRef.current?.click()}
                    type="button"
                    variant="secondary"
                  >
                    {isUploadingImage ? "Wgrywanie..." : "Wybierz zdjecie"}
                  </Button>
                  <Button
                    disabled={
                      isSaving ||
                      isUploadingImage ||
                      isDeletingImage ||
                      isSelectingImageFromLibrary ||
                      isRandomizingImage ||
                      isGeneratingAiImage ||
                      !selectedSubject
                    }
                    onClick={() => {
                      onLoadImageLibrary(selectedSubject?.categoryId ?? null);
                      setIsImageLibraryModalOpen(true);
                    }}
                    type="button"
                    variant="secondary"
                  >
                    Z biblioteki
                  </Button>
                  <Button
                    disabled={
                      isSaving ||
                      isUploadingImage ||
                      isDeletingImage ||
                      isSelectingImageFromLibrary ||
                      isRandomizingImage ||
                      isGeneratingAiImage ||
                      !selectedSubject
                    }
                    onClick={onRandomizeImage}
                    type="button"
                    variant="secondary"
                  >
                    {isRandomizingImage ? "Losowanie..." : "Losuj"}
                  </Button>
                  <Button
                    disabled={
                      isSaving ||
                      isUploadingImage ||
                      isDeletingImage ||
                      isSelectingImageFromLibrary ||
                      isRandomizingImage ||
                      isGeneratingAiImage ||
                      !selectedSubject
                    }
                    onClick={onGenerateAiImage}
                    type="button"
                    variant="secondary"
                  >
                    {isGeneratingAiImage ? "Generowanie..." : "Generuj AI"}
                  </Button>
                  {imagePreviewUrl ? (
                    <Button
                      disabled={
                        isSaving ||
                        isUploadingImage ||
                        isDeletingImage ||
                        isSelectingImageFromLibrary ||
                        isRandomizingImage ||
                        isGeneratingAiImage
                      }
                      onClick={onDeleteImage}
                      type="button"
                      variant="danger"
                    >
                      {isDeletingImage ? "Usuwanie..." : "Usun zdjecie"}
                    </Button>
                  ) : null}
                </div>
              </>
            ) : (
              <p className="home-section-subtitle">Zapisz kurs, aby dodac zdjecie.</p>
            )}
            {imageUploadError ? <span className="field-error">{imageUploadError}</span> : null}
          </div>
        </section>
      ) : null}

      {activeTab === "organization" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Formy realizacji</h3>
            <p>Kurs dziedziczy formy i godziny dydaktyczne z przedmiotu. Tutaj przypisujesz tylko prowadzacych.</p>
          </div>

          <div className="form-checkbox-row">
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

          {formState.deliveries.length === 0 ? (
            <div className="empty-box">
              Wybrany przedmiot nie ma zdefiniowanych form realizacji albo nie zostal jeszcze wybrany.
            </div>
          ) : (
            <div className="editor-list">
              {formState.deliveries.map((delivery, index) => (
                <div key={`${delivery.id ?? "new"}-${delivery.subjectDeliveryId}`} className="summary-card">
                  <div className="editor-section-heading">
                    <h3>Pozycja {index + 1}</h3>
                    <p>Forma i liczba godzin dydaktycznych pochodza z przedmiotu. Ustaw prowadzacego dla tej realizacji.</p>
                  </div>

                  <div className="form-grid-2">
                    <Input
                      id={`courseDeliveryFormName-${index}`}
                      label="Forma realizacji"
                      readOnly
                      value={delivery.courseDeliveryFormName || "-"}
                    />

                    <Input
                      id={`courseDeliveryDuration-${index}`}
                      label="Liczba godzin dydaktycznych"
                      numeric
                      readOnly
                      value={delivery.durationHours || "0"}
                    />
                  </div>

                  <div className="field">
                    <label>Prowadzacy</label>
                    <div className="editor-list">
                      {delivery.lecturers.map((deliveryLecturer, lecturerIndex) => (
                        <div
                          key={`${delivery.subjectDeliveryId}-${lecturerIndex}`}
                          className="actions-row"
                        >
                          <button
                            className="field-trigger-button"
                            disabled={isSaving}
                            id={`courseDeliveryLecturerTrigger-${index}-${lecturerIndex}`}
                            onClick={() =>
                              setActiveLecturerModalIndex({
                                deliveryIndex: index,
                                lecturerIndex,
                              })
                            }
                            type="button"
                          >
                            {deliveryLecturer.lecturerFullName ||
                              lecturers.find(
                                (lecturer) =>
                                  lecturer.id === Number(deliveryLecturer.lecturerId)
                              )?.fullName ||
                              "Bez przypisania"}
                          </button>
                          {lecturerIndex > 0 ? (
                            <Button
                              variant="danger"
                              onClick={() => onRemoveDeliveryLecturer(index, lecturerIndex)}
                              disabled={isSaving}
                            >
                              -
                            </Button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => onAddDeliveryLecturer(index)}
                      disabled={isSaving}
                    >
                      +
                    </Button>
                  </div>

                  {validationErrors.deliveries ? (
                    <span className="field-error">{validationErrors.deliveries}</span>
                  ) : null}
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
              <span>Opiekun kursu</span>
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
                <span>{delivery.courseDeliveryFormName || "Forma realizacji"}</span>
                <strong>{delivery.durationHours || "0"} godz. dydaktyczne</strong>
                <span>
                  {delivery.lecturers
                    .map(
                      (deliveryLecturer) =>
                        deliveryLecturer.lecturerFullName ||
                        lecturers.find(
                          (lecturer) => lecturer.id === Number(deliveryLecturer.lecturerId)
                        )?.fullName ||
                        ""
                    )
                    .filter(Boolean)
                    .join(", ") ||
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

      {isImageLibraryModalOpen ? (
        <CourseImageLibraryPickerModal
          categoryName={selectedSubject?.categoryName ?? ""}
          images={imageLibraryItems}
          isLoading={isLoadingImageLibrary}
          isOpen={isImageLibraryModalOpen}
          isSelecting={isSelectingImageFromLibrary}
          onClose={() => setIsImageLibraryModalOpen(false)}
          onSelectImage={(imageId) => {
            onSelectImageFromLibrary(imageId);
            setIsImageLibraryModalOpen(false);
          }}
          selectedImageUrl={formState.imageUrl}
        />
      ) : null}

      {activeLecturerModalIndex !== null ? (
        <CourseLecturerPickerModal
          lecturers={lecturers}
          isOpen
          onClose={() => setActiveLecturerModalIndex(null)}
          onSelectLecturerId={(value) => {
            onUpdateDeliveryLecturerField(
              activeLecturerModalIndex.deliveryIndex,
              activeLecturerModalIndex.lecturerIndex,
              value
            );
          }}
          selectedLecturerId={activeLecturerModalId}
          allowClear={false}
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
