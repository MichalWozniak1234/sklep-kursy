import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { studentGradesApi } from "@/features/my-courses/api/studentGradesApi";
import type { MyEnrollmentGrades } from "@/features/my-courses/types/studentGrade";
import {
  formatFinalGrade,
  formatPercentage,
  formatPointsDisplay,
} from "@/features/my-courses/types/studentGrade";

interface StudentCourseGradesPageProps {
  courseId: number;
  deliveryId?: number;
  onBackToCourse: () => void;
}

export default function StudentCourseGradesPage({
  courseId,
  deliveryId,
  onBackToCourse,
}: StudentCourseGradesPageProps) {
  const [grades, setGrades] = useState<MyEnrollmentGrades | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deliveryId) {
      setIsLoading(false);
      setError("Brak formy realizacji. Wróć do kursu i wybierz formę.");
      return;
    }

    const resolvedDeliveryId = deliveryId;
    let cancelled = false;

    async function loadGrades() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await studentGradesApi.getGrades(courseId, resolvedDeliveryId);
        if (!cancelled) {
          setGrades(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setGrades(null);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono kursu lub nie masz do niego dostępu.");
          } else {
            setError("Nie udało się pobrać ocen.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadGrades();

    return () => {
      cancelled = true;
    };
  }, [courseId, deliveryId]);

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie ocen...</p>
      </div>
    );
  }

  if (error || !grades) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać ocen."}</p>
        <button className="btn btn-outline" onClick={onBackToCourse} type="button">
          Wróć do kursu
        </button>
      </div>
    );
  }

  const { components, summary } = grades;
  const hasComponents = components.length > 0;

  return (
    <div className="page-layout my-courses-page student-grades-page">
      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Zadania i oceny</h1>
          <p className="home-section-subtitle">{grades.formName}</p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót do kursu
          </button>
        </div>

        <section className="student-grades-summary">
          <span className="my-course-badge my-course-badge-cyan">
            Suma: {formatPointsDisplay(summary.totalEarned, summary.totalMax)}
          </span>
          <span className="my-course-badge my-course-badge-cyan">
            {formatPercentage(summary.percentage)}
          </span>
          <span className="my-course-badge my-course-badge-dark">
            Ocena końcowa: {formatFinalGrade(summary.finalGrade)}
          </span>
          {summary.subjectEcts ? (
            <span className="my-course-badge my-course-badge-cyan">
              ECTS: {summary.subjectEcts}
            </span>
          ) : null}
        </section>

        {!hasComponents ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak elementów punktowych</p>
            <p className="home-section-subtitle">
              Prowadzący jeszcze nie zdefiniował zadań ani kolokwiów dla tej formy realizacji.
            </p>
          </div>
        ) : (
          <div className="student-grades-list">
            {components.map((component) => {
              const isMissing = component.myEarnedPoints === null;

              return (
                <article
                  className={`student-grade-card${isMissing ? " student-grade-card-missing" : ""}`}
                  key={component.id}
                >
                  <header>
                    <h2>{component.title}</h2>
                    <span
                      className={
                        isMissing ? "student-grade-points-missing" : "student-grade-points-earned"
                      }
                    >
                      {formatPointsDisplay(component.myEarnedPoints, component.maxPoints)}
                    </span>
                  </header>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
