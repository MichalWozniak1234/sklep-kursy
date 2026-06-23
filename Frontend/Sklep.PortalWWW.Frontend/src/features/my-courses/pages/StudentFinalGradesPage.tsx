import { useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { studentFinalGradesApi } from "@/features/my-courses/api/studentFinalGradesApi";
import type { MyEnrollmentFinalGradeListItem } from "@/features/my-courses/types/studentFinalGrade";
import { formatFinalGradeDate } from "@/features/my-courses/types/studentFinalGrade";

export default function StudentFinalGradesPage() {
  const [grades, setGrades] = useState<MyEnrollmentFinalGradeListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadGrades() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await studentFinalGradesApi.getFinalGrades();
        if (!cancelled) {
          setGrades(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setGrades([]);
          setError(
            isAxiosError(loadError)
              ? "Nie udało się pobrać listy ocen."
              : "Nie udało się pobrać listy ocen.",
          );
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
  }, []);

  const groupedBySemester = useMemo(() => {
    const groups = new Map<string, MyEnrollmentFinalGradeListItem[]>();

    for (const grade of grades) {
      const key = grade.semesterName || "Bez semestru";
      const bucket = groups.get(key) ?? [];
      bucket.push(grade);
      groups.set(key, bucket);
    }

    return Array.from(groups.entries());
  }, [grades]);

  return (
    <div className="page-layout my-courses-page student-final-grades-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Lista ocen</span>
      </nav>

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Lista ocen</h1>
          <p className="home-section-subtitle">
            Finalne oceny kursów wystawiane przez głównego prowadzącego na koniec semestru.
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        {isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie ocen...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : grades.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak kursów z ocenami</p>
            <p className="home-section-subtitle">
              Finalne oceny pojawią się tutaj po wystawieniu przez głównego prowadzącego.
            </p>
          </div>
        ) : (
          groupedBySemester.map(([semesterName, semesterGrades]) => (
            <section className="student-final-grades-semester" key={semesterName}>
              <header className="student-final-grades-semester-header">
                <i className="bi bi-calendar3" aria-hidden="true" />
                <h2>{semesterName}</h2>
              </header>

              <div className="student-final-grades-list">
                {semesterGrades.map((grade) => (
                  <article className="student-final-grade-card" key={grade.courseId}>
                    <header className="student-final-grade-card-header">
                      <strong>{grade.courseTitle}</strong>
                    </header>

                    <div className="student-final-grade-card-body">
                      <span className="student-final-grade-card-icon" aria-hidden="true">
                        <i className="bi bi-mortarboard-fill" />
                      </span>

                      <div className="student-final-grade-card-details">
                        <div className="student-final-grade-card-row">
                          <span>Ocena</span>
                          <strong className="student-final-grade-card-value">
                            {grade.isIssued ? grade.gradeDisplay : "Nie wystawiono"}
                          </strong>
                        </div>
                        {grade.subjectEcts ? (
                          <div className="student-final-grade-card-row">
                            <span>ECTS</span>
                            <strong>{grade.subjectEcts}</strong>
                          </div>
                        ) : null}
                        <div className="student-final-grade-card-row">
                          <span>Data</span>
                          <strong>{formatFinalGradeDate(grade.issuedAt)}</strong>
                        </div>
                        {grade.mainLecturerFullName ? (
                          <div className="student-final-grade-card-row">
                            <span>Prowadzący</span>
                            <strong>{grade.mainLecturerFullName}</strong>
                          </div>
                        ) : null}
                      </div>

                      <div className="student-final-grade-card-code">
                        Kod: {grade.courseCode || "—"}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
