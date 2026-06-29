import MyCoursesFilters from "@/features/my-courses/components/MyCoursesFilters";
import StudentFinalGradeRow from "@/features/my-courses/components/StudentFinalGradeRow";
import {
  useStudentFinalGradesPage,
  type StudentFinalGradesViewMode,
} from "@/features/my-courses/hooks/useStudentFinalGradesPage";
import {
  formatFinalGradeDate,
  formatGpaValue,
} from "@/features/my-courses/types/studentFinalGrade";

interface StudentFinalGradesPageProps {
  viewMode?: StudentFinalGradesViewMode;
}

export default function StudentFinalGradesPage({
  viewMode = "semester",
}: StudentFinalGradesPageProps) {
  const {
    grades,
    planSummary,
    programSemesters,
    studyPlans,
    filters,
    selectedSemesterFilterLabel,
    isLoading,
    isPlanLoading,
    isFiltersLoading,
    error,
    setStudyPlanId,
    setProgramSemesterNumber,
  } = useStudentFinalGradesPage(viewMode);

  const isPlanView = viewMode === "plan";
  const isBusy = isFiltersLoading || (isPlanView ? isPlanLoading : isLoading);
  const hasPlanFilter = filters.studyPlanId != null;
  const hasSemesterFilter = hasPlanFilter && filters.programSemesterNumber != null;

  return (
    <div className="page-layout my-courses-page student-final-grades-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Lista ocen</span>
      </nav>

      <div className="student-final-grades-toolbar">
        <MyCoursesFilters
          disabled={isFiltersLoading}
          onProgramSemesterChange={setProgramSemesterNumber}
          onStudyPlanChange={setStudyPlanId}
          programSemesterNumber={isPlanView ? null : filters.programSemesterNumber}
          programSemesters={isPlanView ? [] : programSemesters}
          studyPlanId={filters.studyPlanId}
          studyPlans={studyPlans}
        />

        {isPlanView ? (
          <a className="student-final-grades-plan-btn" href="#student-grades">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Lista semestralna
          </a>
        ) : (
          <a className="student-final-grades-plan-btn" href="#student-grades/plan">
            <i className="bi bi-bar-chart-line-fill" aria-hidden="true" />
            Plan studenta (oceny)
          </a>
        )}
      </div>

      {!isPlanView ? (
        <header className="student-final-grades-semester-header">
          <i className="bi bi-calendar3" aria-hidden="true" />
          <h1>{selectedSemesterFilterLabel}</h1>
        </header>
      ) : null}

      <div className="page-layout-body">
        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isBusy ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie ocen...</p>
          </div>
        ) : isPlanView ? (
          !hasPlanFilter ? (
            <div className="empty-state">
              <p className="empty-state-title">Brak planu studiów</p>
              <p className="home-section-subtitle">
                Wybierz plan studiów, aby zobaczyć średnie i oceny z całego toku nauki.
              </p>
            </div>
          ) : !planSummary || planSummary.semesters.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">Brak ocen w planie studiów</p>
              <p className="home-section-subtitle">
                Oceny pojawią się tutaj po wystawieniu przez prowadzących.
              </p>
            </div>
          ) : (
            <>
              <section className="student-final-grades-gpa-card">
                <h2>Średnia</h2>
                <div className="student-final-grades-gpa-card__values">
                  <div className="student-final-grades-gpa-card__item">
                    <span>Studia:</span>
                    <strong>{formatGpaValue(planSummary.overallGpa)}</strong>
                  </div>
                  {planSummary.academicSemesterAverages.map((average) => (
                    <div
                      key={average.semesterName}
                      className="student-final-grades-gpa-card__item"
                    >
                      <span>Semestr {average.semesterName}:</span>
                      <strong>{formatGpaValue(average.gpa)}</strong>
                    </div>
                  ))}
                </div>
              </section>

              {planSummary.semesters.map((semester) => (
                <section
                  className="student-final-grades-plan-semester"
                  key={semester.programSemesterNumber}
                >
                  <header className="student-final-grades-plan-semester__header">
                    <i className="bi bi-calendar3" aria-hidden="true" />
                    <h2>
                      {semester.label}, ECTS: {semester.totalEcts}
                    </h2>
                  </header>

                  <div className="student-final-grades-table-wrap">
                    <table className="student-final-grades-table">
                      <thead>
                        <tr>
                          <th scope="col">Kod przedmiotu</th>
                          <th scope="col">Przedmiot</th>
                          <th scope="col">ECTS</th>
                          <th scope="col">Prowadzący / data</th>
                          <th scope="col">Ocena</th>
                        </tr>
                      </thead>
                      <tbody>
                        {semester.grades.map((grade) => (
                          <tr key={grade.courseId}>
                            <td>{grade.courseCode || "—"}</td>
                            <td>{grade.courseTitle}</td>
                            <td>{grade.subjectEcts ?? "—"}</td>
                            <td>
                              <div className="student-final-grades-table__lecturer">
                                {grade.mainLecturerFullName || "—"}
                              </div>
                              <div className="student-final-grades-table__date">
                                {formatFinalGradeDate(grade.issuedAt)}
                              </div>
                            </td>
                            <td>
                              <strong className="student-final-grades-table__grade">
                                {grade.isIssued ? grade.gradeDisplay : "Nie wystawiono"}
                              </strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </>
          )
        ) : !hasSemesterFilter ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak semestru do wyświetlenia</p>
            <p className="home-section-subtitle">
              Wybierz plan studiów i semestr, aby zobaczyć oceny końcowe.
            </p>
          </div>
        ) : grades.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak ocen w tym semestrze</p>
            <p className="home-section-subtitle">
              Finalne oceny pojawią się tutaj po wystawieniu przez głównego prowadzącego.
            </p>
          </div>
        ) : (
          <div className="student-final-grades-list">
            {grades.map((grade) => (
              <StudentFinalGradeRow key={grade.courseId} grade={grade} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
