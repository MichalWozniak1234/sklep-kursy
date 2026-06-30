import LecturerCourseListItemRow from "@/features/lecturer-courses/components/LecturerCourseListItemRow";
import { useLecturerCoursesPage } from "@/features/lecturer-courses/hooks/useLecturerCoursesPage";
import { formatLecturerAcademicSemesterLabel } from "@/features/lecturer-courses/types/lecturerCourseFilters";

export default function LecturerMyCoursesPage() {
  const {
    courses,
    academicSemesters,
    filters,
    selectedSemesterLabel,
    isLoading,
    isFiltersLoading,
    error,
    setSemesterId,
  } = useLecturerCoursesPage();

  const countLabel = courses.length === 1 ? "1 kurs" : `${courses.length} kursów`;
  const isBusy = isLoading || isFiltersLoading;
  const showSemesterFilter = academicSemesters.length > 0;

  return (
    <div className="page-layout my-courses-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Lista kursów</span>
      </nav>

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Moje kursy</h1>
          <p className="home-section-subtitle">
            {isBusy ? "Ładowanie kursów..." : `${countLabel} — ${selectedSemesterLabel}`}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        {showSemesterFilter ? (
          <section className="my-courses-filters-panel">
            <header className="my-courses-filters-panel__header">
              <i className="bi bi-eye" aria-hidden="true" />
              <span>Filtry</span>
            </header>

            <div className="my-courses-filters-panel__body">
              <label className="my-courses-filter-field">
                <span className="my-courses-filter-field__label">Wybierz semestr</span>
                <select
                  className="my-courses-filter-select"
                  disabled={isFiltersLoading}
                  onChange={(event) => {
                    const value = event.target.value;
                    setSemesterId(value ? Number(value) : null);
                  }}
                  value={filters.semesterId ?? ""}
                >
                  {academicSemesters.map((semester) => (
                    <option key={semester.id} value={semester.id}>
                      {formatLecturerAcademicSemesterLabel(semester)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
        ) : null}

        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isBusy ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie kursów...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak kursów dla wybranego semestru</p>
            <p className="home-section-subtitle">
              Zmień semestr albo poczekaj na przypisanie kursów w systemie.
            </p>
          </div>
        ) : (
          <div className="my-course-list">
            {courses.map((course) => (
              <LecturerCourseListItemRow key={course.courseId} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
