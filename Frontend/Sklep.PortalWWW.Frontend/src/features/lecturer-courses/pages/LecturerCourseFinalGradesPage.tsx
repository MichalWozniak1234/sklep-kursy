import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { lecturerFinalGradesApi } from "@/features/lecturer-courses/api/lecturerFinalGradesApi";
import type { LecturerCourseFinalGradeSheet } from "@/features/lecturer-courses/types/lecturerFinalGrade";
import { FINAL_GRADE_OPTIONS } from "@/features/lecturer-courses/types/lecturerFinalGrade";

interface LecturerCourseFinalGradesPageProps {
  courseId: number;
  onBackToCourse: () => void;
}

type EditableRow = LecturerCourseFinalGradeSheet["rows"][number] & {
  draftGrade: number | null;
};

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

export default function LecturerCourseFinalGradesPage({
  courseId,
  onBackToCourse,
}: LecturerCourseFinalGradesPageProps) {
  const [sheet, setSheet] = useState<LecturerCourseFinalGradeSheet | null>(null);
  const [rows, setRows] = useState<EditableRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSheet() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerFinalGradesApi.getFinalGradeSheet(courseId);
        if (!cancelled) {
          setSheet(data);
          setRows(
            data.rows.map((row) => ({
              ...row,
              draftGrade: row.finalGradeValue,
            })),
          );
        }
      } catch (loadError) {
        if (!cancelled) {
          setSheet(null);
          setRows([]);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono kursu lub nie masz do niego dostępu.");
          } else {
            setError("Nie udało się pobrać arkusza ocen końcowych.");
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
  }, [courseId]);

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

  const handleGradeChange = (memberId: number, value: string) => {
    const parsed = value === "" ? null : Number(value.replace(",", "."));
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.courseGroupMemberId === memberId
          ? { ...row, draftGrade: Number.isFinite(parsed) ? parsed : null }
          : row,
      ),
    );
  };

  const handleSave = async () => {
    if (!sheet?.canIssueFinalGrades) {
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const updatedSheet = await lecturerFinalGradesApi.saveFinalGrades(
        courseId,
        rows.map((row) => ({
          courseGroupMemberId: row.courseGroupMemberId,
          finalGradeValue: row.draftGrade,
        })),
      );
      setSheet(updatedSheet);
      setRows(
        updatedSheet.rows.map((row) => ({
          ...row,
          draftGrade: row.finalGradeValue,
        })),
      );
      setSaveMessage("Oceny końcowe zostały zapisane.");
    } catch (saveError) {
      setSaveMessage(getApiMessage(saveError, "Nie udało się zapisać ocen końcowych."));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie ocen końcowych...</p>
      </div>
    );
  }

  if (error || !sheet) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać ocen końcowych."}</p>
        <button className="btn btn-outline" onClick={onBackToCourse} type="button">
          Wróć do kursu
        </button>
      </div>
    );
  }

  return (
    <div className="page-layout my-courses-page lecturer-attendance-page lecturer-final-grades-page">
      {saveMessage ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {saveMessage}
        </div>
      ) : null}

      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Oceny końcowe kursu</span>
      </nav>

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Oceny końcowe kursu</h1>
          <p className="home-section-subtitle">
            {sheet.courseTitle} · {sheet.semesterName}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót do kursu
          </button>
        </div>

        <section className="lecturer-attendance-summary">
          <span className="my-course-badge my-course-badge-cyan">{sheet.courseCode || "—"}</span>
          {sheet.subjectEcts ? (
            <span className="my-course-badge my-course-badge-cyan">ECTS: {sheet.subjectEcts}</span>
          ) : null}
          {sheet.mainLecturerFullName ? (
            <span className="my-course-badge my-course-badge-dark">
              Główny prowadzący: {sheet.mainLecturerFullName}
            </span>
          ) : null}
        </section>

        {!sheet.canIssueFinalGrades ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak uprawnień do wystawiania ocen</p>
            <p className="home-section-subtitle">
              Finalną ocenę kursu może wystawić wyłącznie główny prowadzący na koniec semestru.
            </p>
          </div>
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak aktywnych studentów w grupach kursu</p>
          </div>
        ) : (
          <>
            <div className="lecturer-attendance-table-wrap">
              <table className="lecturer-attendance-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Grupa</th>
                    <th>Ocena końcowa</th>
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
                      <td>
                        <select
                          className="attendance-field-input attendance-status-select"
                          disabled={isSaving}
                          onChange={(event) =>
                            handleGradeChange(row.courseGroupMemberId, event.target.value)
                          }
                          value={row.draftGrade ?? ""}
                        >
                          <option value="">—</option>
                          {FINAL_GRADE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lecturer-attendance-actions">
              <button
                className="btn btn-primary"
                disabled={isSaving}
                onClick={() => void handleSave()}
                type="button"
              >
                {isSaving ? "Zapisywanie..." : "Zapisz oceny końcowe"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
