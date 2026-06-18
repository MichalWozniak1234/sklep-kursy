import LecturerCourseListItemRow from "@/features/lecturer-courses/components/LecturerCourseListItemRow";
import { useLecturerCoursesPage } from "@/features/lecturer-courses/hooks/useLecturerCoursesPage";

export default function LecturerMyCoursesPage() {
  const { courses, isLoading, error } = useLecturerCoursesPage();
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
              Kursy pojawią się tutaj, gdy zostaniesz przypisany jako prowadzący w systemie.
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
