import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import TextArea from "@/components/ui/TextArea";
import type { Category } from "@/features/categories/types/category";
import type { Course } from "@/features/courses/types/course";
import type {
  CourseTab,
  CourseFormState,
  EditableCourseField,
} from "@/features/courses/types/courseForm";

interface CourseFormProps {
  activeTab: CourseTab;
  categories: Category[];
  formState: CourseFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onTabChange: (tab: CourseTab) => void;
  onUpdateField: (field: EditableCourseField, value: string) => void;
  selectedCourse: Course | null;
  validationErrors: Record<string, string>;
}

const tabs: { key: CourseTab; label: string }[] = [
  { key: "details", label: "Podstawowe" },
  { key: "summary", label: "Podsumowanie" },
];

export default function CourseForm({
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
  selectedCourse,
  validationErrors,
}: CourseFormProps) {
  if (!selectedCourse && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Kurs</p>
          <h2 className="entity-editor-title">{formState.title || "Nowy kurs"}</h2>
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

      <div className="editor-tabs" role="tablist" aria-label="Sekcje kursu">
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
            <p>Kod, nazwa, opis i przypisana kategoria kursu.</p>
          </div>

          <div className="form-grid-2">
            <Input
              error={validationErrors.code}
              id="code"
              label="Kod"
              onValueChange={(value) => onUpdateField("code", value)}
              value={formState.code}
            />

            <Input
              error={validationErrors.title}
              id="title"
              label="Nazwa"
              onValueChange={(value) => onUpdateField("title", value)}
              value={formState.title}
            />
          </div>

          <TextArea
            error={validationErrors.description}
            id="description"
            label="Opis"
            onValueChange={(value) => onUpdateField("description", value)}
            rows={6}
            value={formState.description}
          />

          <Select
            error={validationErrors.categoryId}
            id="categoryId"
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
            id="isPromoted"
            checked={formState.isPromoted === "true"}
            label="Promowany"
            onCheckedChange={(checked) =>
              onUpdateField("isPromoted", checked ? "true" : "false")
            }
          />
        </section>
      ) : null}

      {activeTab === "summary" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Podsumowanie</h3>
            <p>Najważniejsze informacje o kursie i jego wydaniach.</p>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <span>Kod</span>
              <strong>{formState.code || "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Liczba wydan</span>
              <strong>{formState.editionCount || "0"}</strong>
            </div>
            <div className="summary-card">
              <span>Aktywne wydania</span>
              <strong>{formState.activeEditionCount || "0"}</strong>
            </div>
          </div>

          <div className="form-grid-2">
            <Input label="Promowany" readOnly value={formState.isPromoted === "true" ? "Tak" : "Nie"} />
            <Input label="Nazwa" readOnly value={formState.title || "-"} />
          </div>

          <TextArea label="Opis" readOnly rows={6} value={formState.description || "-"} />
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
            Usuń
          </Button>
        ) : null}
      </div>
    </div>
  );
}
