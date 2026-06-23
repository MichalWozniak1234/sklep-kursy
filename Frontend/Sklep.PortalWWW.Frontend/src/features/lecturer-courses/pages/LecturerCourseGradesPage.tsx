import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import GradeComponentEditor, {
  type GradeComponentDraft,
} from "@/features/lecturer-courses/components/GradeComponentEditor";
import GradeEarnedInput from "@/features/lecturer-courses/components/GradeEarnedInput";
import { lecturerGradesApi } from "@/features/lecturer-courses/api/lecturerGradesApi";
import type {
  LecturerCourseGradeComponent,
  LecturerCourseGradeSheet,
  LecturerCourseGradeSheetRow,
} from "@/features/lecturer-courses/types/lecturerGrade";
import {
  formatFinalGrade,
  formatPercentage,
  formatPointValue,
  formatPointsDisplay,
  GRADE_COMPONENT_TYPE_LABELS,
} from "@/features/lecturer-courses/types/lecturerGrade";

interface LecturerCourseGradesPageProps {
  courseId: number;
  deliveryId?: number;
  onBackToCourse: () => void;
}

type EditableRow = LecturerCourseGradeSheetRow;

function cloneRows(rows: EditableRow[]): EditableRow[] {
  return rows.map((row) => ({
    ...row,
    entries: row.entries.map((entry) => ({ ...entry })),
    summary: { ...row.summary },
  }));
}

function getApiMessage(error: unknown, fallback: string): string {
  if (
    isAxiosError(error) &&
    typeof error.response?.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data
  ) {
    const message = error.response.data.message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}

export default function LecturerCourseGradesPage({
  courseId,
  deliveryId,
  onBackToCourse,
}: LecturerCourseGradesPageProps) {
  const [sheet, setSheet] = useState<LecturerCourseGradeSheet | null>(null);
  const [rows, setRows] = useState<EditableRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isComponentSaving, setIsComponentSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [editingComponent, setEditingComponent] = useState<LecturerCourseGradeComponent | null>(
    null,
  );
  const [isAddingComponent, setIsAddingComponent] = useState(false);

  const resolvedDeliveryId = deliveryId ?? sheet?.courseDeliveryId;

  useEffect(() => {
    if (!deliveryId) {
      setIsLoading(false);
      setError("Brak formy realizacji. Wróć do kursu i wybierz formę.");
      return;
    }

    const resolvedDeliveryId = deliveryId;
    let cancelled = false;

    async function loadSheet() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerGradesApi.getGradeSheet(courseId, resolvedDeliveryId);
        if (!cancelled) {
          setSheet(data);
          setRows(cloneRows(data.rows));
        }
      } catch (loadError) {
        if (!cancelled) {
          setSheet(null);
          setRows([]);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono kursu lub nie masz do niego dostępu.");
          } else {
            setError("Nie udało się pobrać arkusza ocen.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadSheet();

    return () => {
      cancelled = true;
    };
  }, [courseId, deliveryId]);

  useEffect(() => {
    if (!saveMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSaveMessage(null);
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [saveMessage]);

  const reloadSheet = async () => {
    if (!resolvedDeliveryId) {
      return;
    }

    const data = await lecturerGradesApi.getGradeSheet(courseId, resolvedDeliveryId);
    setSheet(data);
    setRows(cloneRows(data.rows));
  };

  const handleEarnedChange = (
    memberId: number,
    componentId: number,
    earnedPoints: number | null,
  ) => {
    setRows((currentRows) =>
      currentRows.map((row) => {
        if (row.courseGroupMemberId !== memberId) {
          return row;
        }

        return {
          ...row,
          entries: row.entries.map((entry) =>
            entry.courseGradeComponentId === componentId
              ? { ...entry, earnedPoints }
              : entry,
          ),
        };
      }),
    );
  };

  const hasInvalidEntries = rows.some((row) =>
    row.entries.some(
      (entry) =>
        entry.earnedPoints !== null &&
        (entry.earnedPoints < 0 || entry.earnedPoints > entry.maxPoints),
    ),
  );

  const handleSaveGrades = async () => {
    if (!resolvedDeliveryId || hasInvalidEntries) {
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const updatedSheet = await lecturerGradesApi.saveGrades(courseId, resolvedDeliveryId, {
        rows: rows.map((row) => ({
          courseGroupMemberId: row.courseGroupMemberId,
          entries: row.entries.map((entry) => ({
            courseGradeComponentId: entry.courseGradeComponentId,
            earnedPoints: entry.earnedPoints,
          })),
        })),
      });
      setSheet(updatedSheet);
      setRows(cloneRows(updatedSheet.rows));
      setSaveMessage("Oceny zostały zapisane.");
    } catch (saveError) {
      setSaveMessage(getApiMessage(saveError, "Nie udało się zapisać ocen."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateComponent = async (draft: GradeComponentDraft) => {
    if (!resolvedDeliveryId) {
      return;
    }

    const maxPoints = Number(draft.maxPoints.replace(",", "."));
    if (!draft.title.trim() || !Number.isFinite(maxPoints) || maxPoints <= 0) {
      return;
    }

    setIsComponentSaving(true);
    setSaveMessage(null);

    try {
      const nextSortOrder = (sheet?.components.length ?? 0) + 1;
      await lecturerGradesApi.createComponent(courseId, {
        courseDeliveryId: resolvedDeliveryId,
        title: draft.title.trim(),
        maxPoints,
        sortOrder: nextSortOrder,
        componentType: draft.componentType,
      });
      setIsAddingComponent(false);
      await reloadSheet();
      setSaveMessage("Element punktowy został dodany.");
    } catch (saveError) {
      setSaveMessage(getApiMessage(saveError, "Nie udało się dodać elementu punktowego."));
    } finally {
      setIsComponentSaving(false);
    }
  };

  const handleUpdateComponent = async (draft: GradeComponentDraft) => {
    if (!editingComponent) {
      return;
    }

    const maxPoints = Number(draft.maxPoints.replace(",", "."));
    if (!draft.title.trim() || !Number.isFinite(maxPoints) || maxPoints <= 0) {
      return;
    }

    setIsComponentSaving(true);
    setSaveMessage(null);

    try {
      await lecturerGradesApi.updateComponent(courseId, editingComponent.id, {
        id: editingComponent.id,
        title: draft.title.trim(),
        maxPoints,
        sortOrder: editingComponent.sortOrder,
        componentType: draft.componentType,
      });
      setEditingComponent(null);
      await reloadSheet();
      setSaveMessage("Element punktowy został zaktualizowany.");
    } catch (saveError) {
      setSaveMessage(getApiMessage(saveError, "Nie udało się zaktualizować elementu punktowego."));
    } finally {
      setIsComponentSaving(false);
    }
  };

  const handleDeleteComponent = async (component: LecturerCourseGradeComponent) => {
    const confirmed = window.confirm(`Usunąć element „${component.title}”?`);
    if (!confirmed) {
      return;
    }

    setIsComponentSaving(true);
    setSaveMessage(null);

    try {
      await lecturerGradesApi.deleteComponent(courseId, component.id);
      if (editingComponent?.id === component.id) {
        setEditingComponent(null);
      }
      await reloadSheet();
      setSaveMessage("Element punktowy został usunięty.");
    } catch (saveError) {
      setSaveMessage(getApiMessage(saveError, "Nie udało się usunąć elementu punktowego."));
    } finally {
      setIsComponentSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie arkusza ocen...</p>
      </div>
    );
  }

  if (error || !sheet) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać arkusza ocen."}</p>
        <button className="btn btn-outline" onClick={onBackToCourse} type="button">
          Wróć do kursu
        </button>
      </div>
    );
  }

  const components = sheet.components;
  const meetingsHref =
    resolvedDeliveryId != null
      ? `#my-courses/${courseId}/meetings?deliveryId=${resolvedDeliveryId}`
      : `#my-courses/${courseId}/meetings`;

  return (
    <div className="page-layout my-courses-page lecturer-attendance-page lecturer-grades-page">
      {saveMessage ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {saveMessage}
        </div>
      ) : null}

      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Dziennik ocen</span>
      </nav>

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Dziennik ocen</h1>
          <p className="home-section-subtitle">
            {sheet.formName} · {components.length}{" "}
            {components.length === 1 ? "element punktowy" : "elementów punktowych"}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót do kursu
          </button>
          <a className="student-journal-meetings-link" href={meetingsHref}>
            Zarządzaj obecnościami
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </a>
        </div>

        <section className="lecturer-attendance-summary">
          <span className="my-course-badge my-course-badge-cyan">{sheet.formName}</span>
          <span className="my-course-badge my-course-badge-dark">
            Elementy: {components.length}
          </span>
          {sheet.subjectEcts ? (
            <span className="my-course-badge my-course-badge-cyan">ECTS: {sheet.subjectEcts}</span>
          ) : null}
        </section>

        <section className="grade-components-panel">
          <div className="grade-components-panel-header">
            <h2>Elementy punktowe</h2>
            {!isAddingComponent && !editingComponent ? (
              <button
                className="btn btn-outline"
                disabled={isComponentSaving}
                onClick={() => setIsAddingComponent(true)}
                type="button"
              >
                Dodaj element
              </button>
            ) : null}
          </div>

          {isAddingComponent ? (
            <GradeComponentEditor
              isSaving={isComponentSaving}
              onCancel={() => setIsAddingComponent(false)}
              onSave={(draft) => void handleCreateComponent(draft)}
            />
          ) : null}

          {editingComponent ? (
            <GradeComponentEditor
              component={editingComponent}
              isSaving={isComponentSaving}
              onCancel={() => setEditingComponent(null)}
              onSave={(draft) => void handleUpdateComponent(draft)}
            />
          ) : null}

          {components.length === 0 ? (
            <div className="empty-state">
              <p className="home-section-subtitle">
                Dodaj elementy punktowe (np. zadania, kolokwia), aby móc wpisywać oceny studentom.
              </p>
            </div>
          ) : (
            <ul className="grade-components-list">
              {components.map((component) => (
                <li className="grade-components-list-item" key={component.id}>
                  <div>
                    <strong>{component.title}</strong>
                    <span>
                      {component.isFromTask ? "Z zadania · " : ""}
                      {GRADE_COMPONENT_TYPE_LABELS[component.componentType]} · max{" "}
                      {formatPointValue(component.maxPoints)} pkt
                    </span>
                  </div>
                  <div className="grade-components-list-actions">
                    {component.isFromTask ? (
                      <span className="grade-component-task-badge">Synchronizowane z zadaniem</span>
                    ) : (
                      <>
                    <button
                      className="btn btn-outline"
                      disabled={isComponentSaving || isAddingComponent}
                      onClick={() => {
                        setIsAddingComponent(false);
                        setEditingComponent(component);
                      }}
                      type="button"
                    >
                      Edytuj
                    </button>
                    <button
                      className="btn btn-outline"
                      disabled={isComponentSaving}
                      onClick={() => void handleDeleteComponent(component)}
                      type="button"
                    >
                      Usuń
                    </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {components.length === 0 ? null : rows.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak aktywnych studentów w grupach kursu</p>
          </div>
        ) : (
          <div className="lecturer-attendance-table-wrap grade-sheet-table-wrap">
            <table className="lecturer-attendance-table grade-sheet-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Grupa</th>
                  {components.map((component) => (
                    <th key={component.id}>
                      {component.title}
                      <span className="grade-sheet-column-max">
                        max {formatPointValue(component.maxPoints)}
                      </span>
                    </th>
                  ))}
                  <th>Suma</th>
                  <th>Ocena</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.courseGroupMemberId}>
                    <td>
                      <strong>{row.studentFullName || "—"}</strong>
                      {row.institutionalEmail ? (
                        <span className="lecturer-attendance-email">{row.institutionalEmail}</span>
                      ) : null}
                    </td>
                    <td>{row.courseGroupName || "—"}</td>
                    {row.entries.map((entry) => {
                      const componentMeta = components.find(
                        (component) => component.id === entry.courseGradeComponentId,
                      );
                      const isFromTask = componentMeta?.isFromTask ?? false;

                      return (
                      <td key={entry.courseGradeComponentId}>
                        {isFromTask ? (
                          <span className="grade-sheet-task-points">
                            {entry.earnedPoints ?? "—"}
                          </span>
                        ) : (
                        <GradeEarnedInput
                          disabled={isSaving || isComponentSaving}
                          earnedPoints={entry.earnedPoints}
                          maxPoints={entry.maxPoints}
                          onChange={(value) =>
                            handleEarnedChange(
                              row.courseGroupMemberId,
                              entry.courseGradeComponentId,
                              value,
                            )
                          }
                        />
                        )}
                      </td>
                      );
                    })}
                    <td className="grade-sheet-summary-cell">
                      <span className="grade-sheet-points-positive">
                        {formatPointsDisplay(row.summary.totalEarned, row.summary.totalMax)}
                      </span>
                      <span className="grade-sheet-percentage">
                        {formatPercentage(row.summary.percentage)}
                      </span>
                    </td>
                    <td className="grade-sheet-summary-cell">
                      <strong className="grade-sheet-final-grade">
                        {formatFinalGrade(row.summary.finalGrade)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {components.length > 0 && rows.length > 0 ? (
          <div className="lecturer-attendance-actions">
            <button
              className="btn btn-primary"
              disabled={isSaving || isComponentSaving || hasInvalidEntries}
              onClick={() => void handleSaveGrades()}
              type="button"
            >
              {isSaving ? "Zapisywanie..." : "Zapisz oceny"}
            </button>
            {hasInvalidEntries ? (
              <p className="grade-sheet-validation-hint">
                Punkty muszą mieścić się w zakresie 0–maksimum dla każdego elementu.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
