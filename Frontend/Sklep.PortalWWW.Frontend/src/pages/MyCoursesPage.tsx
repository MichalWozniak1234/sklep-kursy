import MyCourseListItemRow from "@/features/my-courses/components/MyCourseListItemRow";
import { useMyCoursesPage } from "@/features/my-courses/hooks/useMyCoursesPage";

export default function MyCoursesPage() {
  const { courses, isLoading, error } = useMyCoursesPage();
  const countLabel = courses.length === 1 ? "1 kurs" : `${courses.length} kursów`;

  return (
    <div className="page-layout my-courses-page">
      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Moje kursy</h1>
          <p className="home-section-subtitle">
            {isLoading ? "Ładowanie kursów..." : countLabel}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie kursów...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak przypisanych kursów</p>
            <p className="home-section-subtitle">
              Kursy zakupione na koncie Customer pojawią się tutaj po zalogowaniu kontem studenckim.
            </p>
            <a className="btn btn-outline" href="#shop">
              Przejdź do katalogu
            </a>
          </div>
        ) : (
          <div className="my-course-list">
            {courses.map((course) => (
              <MyCourseListItemRow key={course.enrollmentId} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
