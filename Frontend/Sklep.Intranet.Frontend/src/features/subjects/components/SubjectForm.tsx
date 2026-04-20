import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import RichTextField from "@/components/ui/RichTextField";
import { isRichTextEmpty } from "@/utils/richText";
import type { Category } from "@/features/categories/types/category";
import type { Subject } from "@/features/subjects/types/subject";
import type {
  SubjectTab,
  SubjectFormState,
  EditableSubjectField,
} from "@/features/subjects/types/subjectForm";

interface SubjectFormProps {
  activeTab: SubjectTab;
  categories: Category[];
  formState: SubjectFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onTabChange: (tab: SubjectTab) => void;
  onUpdateField: (field: EditableSubjectField, value: string) => void;
  selectedSubject: Subject | null;
  validationErrors: Record<string, string>;
}

const tabs: { key: SubjectTab; label: string }[] = [
  { key: "details", label: "Podstawowe" },
  { key: "summary", label: "Podsumowanie" },
];

export default function SubjectForm({
  activeTab,
  categories,
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onTabChange,
  onUpdateField,
  selectedSubject,
  validationErrors,
}: SubjectFormProps) {
  if (!selectedSubject && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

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
            <span>Promocja</span>
            <strong>{formState.isPromoted === "true" ? "Tak" : "Nie"}</strong>
          </div>
        </div>
      </div>

      <div className="editor-tabs" role="tablist" aria-label="Sekcje przedmiotu">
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

          <RichTextField
            disabled={isSaving}
            id="subjectDescription"
            label="Opis"
            onValueChange={(value) => onUpdateField("description", value)}
            rows={6}
            value={formState.description}
          />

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

          <Checkbox
            checked={formState.isPromoted === "true"}
            id="subjectPromoted"
            label="Promowany"
            onCheckedChange={(checked) => onUpdateField("isPromoted", checked ? "true" : "false")}
          />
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
              <span>Liczba kursow</span>
              <strong>{formState.courseCount || "0"}</strong>
            </div>
            <div className="summary-card">
              <span>Aktywne kursy</span>
              <strong>{formState.activeCourseCount || "0"}</strong>
            </div>
          </div>

          <div className="form-grid-2">
            <Input label="Promowany" readOnly value={formState.isPromoted === "true" ? "Tak" : "Nie"} />
            <Input label="Nazwa" readOnly value={formState.title || "-"} />
          </div>

          <div className="field">
            <label htmlFor="subjectDescriptionSummaryPreview">Opis</label>
            {isRichTextEmpty(formState.description) ? (
              <div
                className="rich-text-preview rich-text-preview--empty"
                id="subjectDescriptionSummaryPreview"
              >
                —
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
