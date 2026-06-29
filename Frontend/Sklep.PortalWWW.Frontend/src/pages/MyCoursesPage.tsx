import MyCourseListItemRow from "@/features/my-courses/components/MyCourseListItemRow";
import MyCoursesFilters from "@/features/my-courses/components/MyCoursesFilters";
import { useMyCoursesPage } from "@/features/my-courses/hooks/useMyCoursesPage";

export default function MyCoursesPage() {
  const {
    courses,
    academicSemesters,
    studyPlans,
    filters,
    selectedSemesterLabel,
    selectedStudyPlanLabel,
    isLoading,
    isFiltersLoading,
    error,
    setAcademicSemesterId,
    setStudyPlanId,
  } = useMyCoursesPage();

  const countLabel = courses.length === 1 ? "1 kurs" : `${courses.length} kursów`;
  const showContextBanner =
    academicSemesters.length > 0 || studyPlans.length > 0;
  const isBusy = isLoading || isFiltersLoading;

  return (
    <div className="page-layout my-courses-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Lista kursów</span>
      </nav>

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Lista kursów</h1>
          <p className="home-section-subtitle">
            {isBusy ? "Ładowanie kursów..." : countLabel}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <MyCoursesFilters
          academicSemesterId={filters.academicSemesterId}
          academicSemesters={academicSemesters}
          disabled={isBusy}
          onAcademicSemesterChange={setAcademicSemesterId}
          onStudyPlanChange={setStudyPlanId}
          studyPlanId={filters.studyPlanId}
          studyPlans={studyPlans}
        />

        {showContextBanner ? (
          <div className="my-courses-context-banner">
            <span>{selectedSemesterLabel}</span>
            {studyPlans.length > 0 ? (
              <>
                <span aria-hidden="true">|</span>
                <span>{selectedStudyPlanLabel}</span>
              </>
            ) : null}
          </div>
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
            <p className="empty-state-title">Brak kursów dla wybranych filtrów</p>
            <p className="home-section-subtitle">
              Zmień semestr lub plan studiów albo poczekaj na przypisanie kursów przez uczelnię.
            </p>
          </div>
        ) : (
          <div className="my-course-list">
            {courses.map((course) => (
              <MyCourseListItemRow key={course.courseId} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
