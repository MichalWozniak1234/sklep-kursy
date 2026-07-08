import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import RichTextField from "@/components/ui/RichTextField";
import Select from "@/components/ui/Select";
import type { Category } from "@/features/categories/types/category";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import type { Subject } from "@/features/subjects/types/subject";
import type {
  EditableSubjectField,
  SubjectDeliveryFormState,
  SubjectFormState,
  SubjectTab,
} from "@/features/subjects/types/subjectForm";
import { isRichTextEmpty } from "@/utils/richText";

interface SubjectFormProps {
  activeTab: SubjectTab;
  categories: Category[];
  courseDeliveryForms: CourseDeliveryForm[];
  formState: SubjectFormState;
  isCreating: boolean;
  isSaving: boolean;
  onAddDelivery: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onRemoveDelivery: (index: number) => void;
  onSave: () => void;
  onTabChange: (tab: SubjectTab) => void;
  onUpdateDeliveryField: (
    index: number,
    field: "courseDeliveryFormId" | "durationHours" | "requiresComputerRoom",
    value: string | boolean
  ) => void;
  onUpdateField: (field: EditableSubjectField, value: string) => void;
  selectedSubject: Subject | null;
  validationErrors: Record<string, string>;
}

const tabs: { key: SubjectTab; label: string }[] = [
  { key: "details", label: "Podstawowe" },
  { key: "organization", label: "Realizacja" },
  { key: "summary", label: "Podsumowanie" },
];

function hasDuplicateDeliveryForm(
  delivery: SubjectDeliveryFormState,
  deliveries: SubjectFormState["deliveries"]
) {
  const normalizedId = Number(delivery.courseDeliveryFormId);
  if (!Number.isFinite(normalizedId) || normalizedId <= 0) {
    return false;
  }

  return (
    deliveries.filter(
      (currentDelivery) => Number(currentDelivery.courseDeliveryFormId) === normalizedId
    ).length > 1
  );
}

function isDeliveryFormInvalid(
  delivery: SubjectDeliveryFormState,
  deliveries: SubjectFormState["deliveries"]
) {
  return !delivery.courseDeliveryFormId || hasDuplicateDeliveryForm(delivery, deliveries);
}

function isDeliveryDurationInvalid(delivery: SubjectDeliveryFormState) {
  const normalizedDuration = delivery.durationHours.replace(",", ".").trim();
  const parsedDuration = Number(normalizedDuration);
  return !normalizedDuration || Number.isNaN(parsedDuration) || parsedDuration <= 0;
}

export default function SubjectForm({
  activeTab,
  categories,
  courseDeliveryForms,
  formState,
  isCreating,
  isSaving,
  onAddDelivery,
  onCancel,
  onDelete,
  onRemoveDelivery,
  onSave,
  onTabChange,
  onUpdateDeliveryField,
  onUpdateField,
  selectedSubject,
  validationErrors,
}: SubjectFormProps) {
  if (!selectedSubject && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const hasDeliveriesError = Boolean(validationErrors.deliveries);

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Przedmiot</p>
          <h2 className="entity-editor-title">{formState.title || "Nowy przedmiot"}</h2>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Kod</span>
            <strong>{formState.code || "-"}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Godziny dydaktyczne</span>
            <strong>{formState.totalDurationHours || "0"}</strong>
          </div>
        </div>
      </div>

      <div className="editor-tabs" role="tablist" aria-label="Sekcje przedmiotu">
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
            <p>Kod, nazwa, opis i przypisana kategoria przedmiotu.</p>
          </div>

          <div className="form-grid-2">
            <Input
              error={validationErrors.code}
              id="subjectCode"
              label="Kod"
              onValueChange={(value) => onUpdateField("code", value)}
              value={formState.code}
            />

            <Input
              error={validationErrors.title}
              id="subjectTitle"
              label="Nazwa"
              onValueChange={(value) => onUpdateField("title", value)}
              value={formState.title}
            />
          </div>

          <Input
            id="subjectEcts"
            label="ECTS"
            min="0"
            onValueChange={(value) => onUpdateField("ects", value)}
            step="1"
            type="number"
            value={formState.ects}
          />

          <div className="subject-description-note-shell">
            <RichTextField
              disabled={isSaving}
              emojiOptions={["📚", "🎓", "✅", "💡", "📝", "🔬", "💻", "⭐"]}
              id="subjectDescription"
              label="Opis"
              onValueChange={(value) => onUpdateField("description", value)}
              rows={10}
              toolbarPosition="bottom"
              value={formState.description}
              variant="notes"
            />
          </div>

          <Select
            error={validationErrors.categoryId}
            id="subjectCategoryId"
            label="Kategoria"
            onValueChange={(value) => onUpdateField("categoryId", value)}
            value={formState.categoryId}
          >
            <option value="">Wybierz kategorie</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </section>
      ) : null}

      {activeTab === "organization" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Formy realizacji</h3>
            <p>Na przedmiocie definiujesz formy realizacji i liczbe godzin dydaktycznych odziedziczana przez kursy.</p>
          </div>

          <div className="editor-inline-actions editor-inline-actions-spaced">
            <Button onClick={onAddDelivery}>Dodaj forme realizacji</Button>
          </div>

          {formState.deliveries.length > 0 ? (
            <div className="editor-list">
              {formState.deliveries.map((delivery, index) => {
                const deliveryFormError =
                  hasDeliveriesError && isDeliveryFormInvalid(delivery, formState.deliveries)
                    ? "Nieprawidlowa forma realizacji."
                    : undefined;
                const deliveryDurationError =
                  hasDeliveriesError && isDeliveryDurationInvalid(delivery)
                    ? "Nieprawidlowa liczba godzin dydaktycznych."
                    : undefined;

                return (
                  <div key={`${delivery.id ?? "new"}-${delivery.sortOrder}`} className="summary-card">
                  <div className="editor-section-heading">
                    <h3>Pozycja {index + 1}</h3>
                    <p>Wybierz forme realizacji i liczbe godzin dydaktycznych dla przedmiotu.</p>
                  </div>

                  <div className="form-grid-2">
                    <Select
                      error={deliveryFormError}
                      hideErrorMessage
                      id={`subjectDeliveryForm-${index}`}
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
                      error={deliveryDurationError}
                      hideErrorMessage
                      id={`subjectDeliveryDuration-${index}`}
                      label="Liczba godzin dydaktycznych"
                      min="0.5"
                      onValueChange={(value) =>
                        onUpdateDeliveryField(index, "durationHours", value)
                      }
                      step="0.5"
                      type="number"
                      value={delivery.durationHours}
                    />
                  </div>

                  <Checkbox
                    checked={delivery.requiresComputerRoom}
                    id={`subjectDeliveryRequiresComputerRoom-${index}`}
                    label="Wymaga sali komputerowej"
                    onCheckedChange={(checked) =>
                      onUpdateDeliveryField(index, "requiresComputerRoom", checked)
                    }
                  />

                  <Button variant="secondary" onClick={() => onRemoveDelivery(index)}>
                    Usun pozycje
                  </Button>
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>
      ) : null}

      {activeTab === "summary" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Podsumowanie</h3>
            <p>Najwazniejsze informacje o przedmiocie i przypisanych do niego kursach.</p>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <span>Kod</span>
              <strong>{formState.code || "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Godziny dydaktyczne</span>
              <strong>{formState.totalDurationHours || "0"}</strong>
            </div>
            <div className="summary-card">
              <span>ECTS</span>
              <strong>{formState.ects || "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Liczba kursow</span>
              <strong>{formState.courseCount || "0"}</strong>
            </div>
            <div className="summary-card">
              <span>Aktywne kursy</span>
              <strong>{formState.activeCourseCount || "0"}</strong>
            </div>
          </div>

          <div className="form-grid-2">
            <Input label="Nazwa" readOnly value={formState.title || "-"} />
            <div />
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
                <strong>{delivery.durationHours || "0"} godz. dydaktyczne</strong>
                {delivery.requiresComputerRoom ? <small>Wymaga sali komputerowej</small> : null}
              </div>
            ))}
          </div>

          <div className="field">
            <label htmlFor="subjectDescriptionSummaryPreview">Opis</label>
            {isRichTextEmpty(formState.description) ? (
              <div
                className="rich-text-preview rich-text-preview--empty"
                id="subjectDescriptionSummaryPreview"
              >
                -
              </div>
            ) : (
              <div
                className="rich-text-preview"
                id="subjectDescriptionSummaryPreview"
                dangerouslySetInnerHTML={{ __html: formState.description }}
              />
            )}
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
