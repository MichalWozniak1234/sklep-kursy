import { useState } from "react";
import type {
  GradeComponentTypeValue,
  LecturerCourseGradeComponent,
} from "@/features/lecturer-courses/types/lecturerGrade";
import { GRADE_COMPONENT_TYPE_LABELS } from "@/features/lecturer-courses/types/lecturerGrade";

export interface GradeComponentDraft {
  title: string;
  maxPoints: string;
  componentType: GradeComponentTypeValue;
}

interface GradeComponentEditorProps {
  component?: LecturerCourseGradeComponent | null;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (draft: GradeComponentDraft) => void;
}

const COMPONENT_TYPE_OPTIONS = Object.entries(GRADE_COMPONENT_TYPE_LABELS).map(
  ([value, label]) => ({
    value: Number(value) as GradeComponentTypeValue,
    label,
  }),
);

export function createEmptyComponentDraft(): GradeComponentDraft {
  return {
    title: "",
    maxPoints: "",
    componentType: 0,
  };
}

export function createComponentDraft(component: LecturerCourseGradeComponent): GradeComponentDraft {
  return {
    title: component.title,
    maxPoints: component.maxPoints.toString(),
    componentType: component.componentType,
  };
}

export default function GradeComponentEditor({
  component = null,
  isSaving,
  onCancel,
  onSave,
}: GradeComponentEditorProps) {
  const [draft, setDraft] = useState<GradeComponentDraft>(
    component ? createComponentDraft(component) : createEmptyComponentDraft(),
  );

  const parsedMax = Number(draft.maxPoints.replace(",", "."));
  const isValid =
    draft.title.trim().length > 0 && Number.isFinite(parsedMax) && parsedMax > 0;

  return (
    <section className="grade-component-editor">
      <header className="grade-component-editor-header">
        <h3>{component ? "Edytuj element punktowy" : "Dodaj element punktowy"}</h3>
      </header>

      <div className="grade-component-editor-fields">
        <label className="grade-component-field">
          <span>Tytuł</span>
          <input
            className="attendance-field-input"
            disabled={isSaving}
            onChange={(event) =>
              setDraft((current) => ({ ...current, title: event.target.value }))
            }
            placeholder="np. Kolokwium 1"
            type="text"
            value={draft.title}
          />
        </label>

        <label className="grade-component-field">
          <span>Maks. punktów</span>
          <input
            className="attendance-field-input"
            disabled={isSaving}
            inputMode="decimal"
            min="0.1"
            onChange={(event) =>
              setDraft((current) => ({ ...current, maxPoints: event.target.value }))
            }
            step="0.5"
            type="number"
            value={draft.maxPoints}
          />
        </label>

        <label className="grade-component-field">
          <span>Typ</span>
          <select
            className="attendance-field-input"
            disabled={isSaving}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                componentType: Number(event.target.value) as GradeComponentTypeValue,
              }))
            }
            value={draft.componentType}
          >
            {COMPONENT_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grade-component-editor-actions">
        <button
          className="btn btn-primary"
          disabled={isSaving || !isValid}
          onClick={() => onSave(draft)}
          type="button"
        >
          {isSaving ? "Zapisywanie..." : component ? "Zapisz zmiany" : "Dodaj element"}
        </button>
        <button className="btn btn-outline" disabled={isSaving} onClick={onCancel} type="button">
          Anuluj
        </button>
      </div>
    </section>
  );
}
