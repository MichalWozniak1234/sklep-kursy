import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { studentStudyPlanApi } from "@/features/study-plans/api/studentStudyPlanApi";
import type {
  MyStudyPlanDetail,
  MyStudyPlanItem,
  MyStudyPlanSemesterDetail,
} from "@/features/study-plans/types/studentStudyPlan";
import {
  formatHoursBreakdown,
  getEnrollmentStatusLabel,
} from "@/features/study-plans/types/studentStudyPlan";
import { buildCoursePageTagLabels } from "@/features/my-courses/utils/coursePageTags";

interface StudentStudyPlanDetailPageProps {
  planId: number;
}

export default function StudentStudyPlanDetailPage({ planId }: StudentStudyPlanDetailPageProps) {
  const [plan, setPlan] = useState<MyStudyPlanDetail | null>(null);
  const [expandedSemester, setExpandedSemester] = useState<number | null>(null);
  const [semesterDetails, setSemesterDetails] = useState<Record<number, MyStudyPlanSemesterDetail>>({});
  const [loadingSemester, setLoadingSemester] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPlan() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await studentStudyPlanApi.getMyStudyPlanDetail(planId);
        if (!cancelled) {
          setPlan(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setPlan(null);
          setError(
            isAxiosError(loadError) && loadError.response?.status === 404
              ? "Nie znaleziono planu studiów."
              : "Nie udało się pobrać planu studiów.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadPlan();
    return () => {
      cancelled = true;
    };
  }, [planId]);

  async function toggleSemester(semesterNumber: number) {
    if (expandedSemester === semesterNumber) {
      setExpandedSemester(null);
      return;
    }

    setExpandedSemester(semesterNumber);

    if (semesterDetails[semesterNumber]) {
      return;
    }

    setLoadingSemester(semesterNumber);
    try {
      const data = await studentStudyPlanApi.getMyStudyPlanSemester(planId, semesterNumber);
      setSemesterDetails((current) => ({ ...current, [semesterNumber]: data }));
    } catch {
      setError("Nie udało się pobrać przedmiotów semestru.");
    } finally {
      setLoadingSemester(null);
    }
  }

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie planu studiów...</p>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać planu."}</p>
        <a className="btn btn-outline" href="#study-plans">
          Wróć do listy
        </a>
      </div>
    );
  }

  const tagLabels = buildCoursePageTagLabels(plan.studyForm, plan.code);

  return (
    <div className="page-layout my-courses-page study-plans-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <a href="#study-plans">Plan studenta</a>
      </nav>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar study-plans-toolbar">
          <a className="my-course-back-btn" href="#study-plans">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót
          </a>
          <a className="study-plans-grades-link" href="#student-grades">
            Plan studenta (oceny)
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </a>
        </div>

        <section className="course-journal-banner">
          <h1 className="course-journal-banner__title">{plan.name}</h1>
          <span className="course-journal-banner__code">{plan.code}</span>
        </section>

        {tagLabels.length > 0 ? (
          <section className="course-journal-tags">
            <div className="course-journal-tags__list">
              {tagLabels.map((label) => (
                <span className="course-journal-tag" key={label}>
                  {label}
                </span>
              ))}
            </div>
            {plan.badgeLabel ? (
              <span className="course-journal-requirements-btn study-plans-badge-static">
                {plan.badgeLabel}
              </span>
            ) : null}
          </section>
        ) : null}

        <div className="study-plan-detail-layout">
          <aside className="my-course-info-card study-plan-info-card">
            <header className="my-course-info-card-header">
              <i className="bi bi-info-circle" aria-hidden="true" />
              <h2>Informacje</h2>
            </header>
            <dl className="my-course-info-list study-plan-info-list">
              {plan.universityName ? (
                <div>
                  <dt>Nazwa uczelni</dt>
                  <dd>{plan.universityName}</dd>
                </div>
              ) : null}
              <div>
                <dt>Liczba semestrów</dt>
                <dd>{plan.semesterCount}</dd>
              </div>
              {plan.fieldOfStudy ? (
                <div>
                  <dt>Kierunek studiów</dt>
                  <dd>{plan.fieldOfStudy}</dd>
                </div>
              ) : null}
              {plan.studyForm ? (
                <div>
                  <dt>Forma studiów</dt>
                  <dd>{plan.studyForm}</dd>
                </div>
              ) : null}
              {plan.studyType ? (
                <div>
                  <dt>Rodzaj studiów</dt>
                  <dd>{plan.studyType}</dd>
                </div>
              ) : null}
              {plan.language ? (
                <div>
                  <dt>Język studiów</dt>
                  <dd>{plan.language}</dd>
                </div>
              ) : null}
              {plan.studyYearsStart && plan.studyYearsEnd ? (
                <div>
                  <dt>Lata studiów</dt>
                  <dd>
                    {plan.studyYearsStart} - {plan.studyYearsEnd}
                  </dd>
                </div>
              ) : null}
              {plan.currentStudentYear ? (
                <div>
                  <dt>Rok studiów</dt>
                  <dd>{plan.currentStudentYear}</dd>
                </div>
              ) : null}
              {plan.facultyName ? (
                <div>
                  <dt>Wydział / instytut</dt>
                  <dd>{plan.facultyName}</dd>
                </div>
              ) : null}
              {plan.specializations ? (
                <div>
                  <dt>Specjalność</dt>
                  <dd>{plan.specializations}</dd>
                </div>
              ) : null}
              {plan.advisorFullName ? (
                <div>
                  <dt>Opiekun studiów</dt>
                  <dd>{plan.advisorFullName}</dd>
                </div>
              ) : null}
            </dl>
          </aside>

          <section className="study-plan-semesters">
            {plan.semesters.map((semester) => {
              const isExpanded = expandedSemester === semester.semesterNumber;
              const details = semesterDetails[semester.semesterNumber];

              return (
                <div className="study-plan-semester-block" key={semester.semesterNumber}>
                  <button
                    className={`study-plan-semester-header${isExpanded ? " is-expanded" : ""}`}
                    onClick={() => void toggleSemester(semester.semesterNumber)}
                    type="button"
                  >
                    <i className="bi bi-list-ul" aria-hidden="true" />
                    <span>{semester.label}</span>
                    <i
                      className={`bi ${isExpanded ? "bi-chevron-up" : "bi-chevron-down"}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isExpanded ? (
                    <div className="study-plan-semester-body">
                      {loadingSemester === semester.semesterNumber ? (
                        <p className="home-section-subtitle">Ładowanie przedmiotów...</p>
                      ) : details && details.items.length > 0 ? (
                        <ul className="study-plan-subject-list">
                          {details.items.map((item) => (
                            <StudyPlanSubjectRow item={item} key={item.id} />
                          ))}
                        </ul>
                      ) : (
                        <p className="home-section-subtitle">Brak przedmiotów w tym semestrze.</p>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}

function StudyPlanSubjectRow({ item }: { item: MyStudyPlanItem }) {
  const isActive = item.enrollmentStatus === "Active" || item.enrollmentStatus === "Completed";
  const title = `${item.title} / ${item.code}`;
  const hours = formatHoursBreakdown(item.hoursBreakdown);

  const content = (
    <>
      <span className="study-plan-subject-icon" aria-hidden="true">
        <i className="bi bi-display" />
      </span>
      <div className="study-plan-subject-content">
        <strong>{title}</strong>
        <span>
          ECTS: {item.ects ?? "—"} · {item.assessmentType || "—"} · {item.language || "—"}
        </span>
        <span>Liczba godzin: {hours}</span>
        <span className={`study-plan-subject-status study-plan-subject-status--${item.enrollmentStatus.toLowerCase()}`}>
          {getEnrollmentStatusLabel(item.enrollmentStatus)}
        </span>
      </div>
      {isActive ? (
        <span className="study-plan-subject-link-icon" aria-hidden="true">
          <i className="bi bi-search" />
        </span>
      ) : null}
    </>
  );

  if (isActive && item.courseId) {
    return (
      <li>
        <a className="study-plan-subject-row" href={`#my-courses/${item.courseId}`}>
          {content}
        </a>
      </li>
    );
  }

  return (
    <li>
      <div className="study-plan-subject-row study-plan-subject-row--static">{content}</div>
    </li>
  );
}
