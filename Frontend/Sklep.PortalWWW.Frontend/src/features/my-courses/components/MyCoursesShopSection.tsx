import {
  formatAcademicSemesterLabel,
  type MyAcademicSemester,
} from "@/features/my-courses/types/myCourseFilters";
import type { MyCourseListItem } from "@/features/my-courses/types/myCourse";
import MyCourseListItemRow from "@/features/my-courses/components/MyCourseListItemRow";

interface MyCoursesShopSectionProps {
  courses: MyCourseListItem[];
  academicSemesters: MyAcademicSemester[];
  academicSemesterId: number | null;
  disabled?: boolean;
  isLoading?: boolean;
  onAcademicSemesterChange: (value: number | null) => void;
}

export default function MyCoursesShopSection({
  courses,
  academicSemesters,
  academicSemesterId,
  disabled = false,
  isLoading = false,
  onAcademicSemesterChange,
}: MyCoursesShopSectionProps) {
  if (academicSemesters.length === 0) {
    return null;
  }

  return (
    <section className="my-courses-shop-section">
      <div className="my-courses-shop-section__header">
        <h2>Kursy ze sklepu</h2>
        {academicSemesters.length > 0 ? (
          <label className="my-courses-filter-field my-courses-filter-field--inline">
            <span className="my-courses-filter-field__label">Semestr</span>
            <select
              className="my-courses-filter-select"
              disabled={disabled}
              onChange={(event) => {
                const value = event.target.value;
                onAcademicSemesterChange(value ? Number(value) : null);
              }}
              value={academicSemesterId ?? ""}
            >
              {academicSemesters.map((semester) => (
                <option key={semester.id} value={semester.id}>
                  {formatAcademicSemesterLabel(semester)}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {isLoading ? (
        <p className="home-section-subtitle">Ładowanie kursów ze sklepu...</p>
      ) : courses.length === 0 ? (
        <p className="home-section-subtitle">Brak kursów ze sklepu dla wybranego semestru.</p>
      ) : (
        <div className="my-course-list my-course-list--shop">
          {courses.map((course) => (
            <MyCourseListItemRow key={course.courseId} course={course} />
          ))}
        </div>
      )}
    </section>
  );
}
