import MyCourseListItemRow from "@/features/my-courses/components/MyCourseListItemRow";
import MyCoursesFilters from "@/features/my-courses/components/MyCoursesFilters";
import MyCoursesShopSection from "@/features/my-courses/components/MyCoursesShopSection";
import { useMyCoursesPage } from "@/features/my-courses/hooks/useMyCoursesPage";

export default function MyCoursesPage() {
  const {
    programCourses,
    shopCourses,
    programSemesters,
    shopAcademicSemesters,
    studyPlans,
    filters,
    selectedPlanFieldOfStudy,
    selectedPlanSpecializations,
    isLoading,
    isFiltersLoading,
    isShopLoading,
    error,
    setStudyPlanId,
    setProgramSemesterNumber,
    setShopAcademicSemesterId,
  } = useMyCoursesPage();

  const programCountLabel =
    programCourses.length === 1 ? "1 kurs" : `${programCourses.length} kursów`;
  const shopCountLabel = shopCourses.length === 1 ? "1 kurs" : `${shopCourses.length} kursów`;
  const showContextBanner =
    selectedPlanFieldOfStudy.trim() || selectedPlanSpecializations.trim();
  const isBusy = isLoading || isFiltersLoading;
  const hasProgramContext = studyPlans.length > 0 || programSemesters.length > 0;
  const pageCountLabel = hasProgramContext ? programCountLabel : shopCountLabel;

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
            {isBusy || isShopLoading ? "Ładowanie kursów..." : pageCountLabel}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <MyCoursesFilters
          disabled={isBusy}
          onProgramSemesterChange={setProgramSemesterNumber}
          onStudyPlanChange={setStudyPlanId}
          programSemesterNumber={filters.programSemesterNumber}
          programSemesters={programSemesters}
          studyPlanId={filters.studyPlanId}
          studyPlans={studyPlans}
        />

        {showContextBanner ? (
          <div className="my-courses-context-banner">
            {selectedPlanFieldOfStudy.trim() ? (
              <span>Kierunek: {selectedPlanFieldOfStudy}</span>
            ) : null}
            {selectedPlanFieldOfStudy.trim() && selectedPlanSpecializations.trim() ? (
              <span aria-hidden="true">|</span>
            ) : null}
            {selectedPlanSpecializations.trim() ? (
              <span>Specjalność: {selectedPlanSpecializations}</span>
            ) : null}
          </div>
        ) : null}

        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : !hasProgramContext ? null : isBusy ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie kursów...</p>
          </div>
        ) : programCourses.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak kursów dla wybranego semestru</p>
            <p className="home-section-subtitle">
              Zmień semestr lub plan studiów albo poczekaj na przypisanie kursów przez uczelnię.
            </p>
          </div>
        ) : (
          <div className="my-course-list">
            {programCourses.map((course) => (
              <MyCourseListItemRow key={course.courseId} course={course} />
            ))}
          </div>
        )}

        <MyCoursesShopSection
          academicSemesterId={filters.shopAcademicSemesterId}
          academicSemesters={shopAcademicSemesters}
          courses={shopCourses}
          disabled={isShopLoading}
          isLoading={isShopLoading}
          onAcademicSemesterChange={setShopAcademicSemesterId}
        />
      </div>
    </div>
  );
}
