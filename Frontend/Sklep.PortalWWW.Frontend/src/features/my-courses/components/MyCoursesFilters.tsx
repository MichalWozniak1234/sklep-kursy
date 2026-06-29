import {
  formatAcademicSemesterLabel,
  type MyAcademicSemester,
} from "@/features/my-courses/types/myCourseFilters";
import type { MyStudyPlanListItem } from "@/features/study-plans/types/studentStudyPlan";

interface MyCoursesFiltersProps {
  academicSemesters: MyAcademicSemester[];
  studyPlans: MyStudyPlanListItem[];
  academicSemesterId: number | null;
  studyPlanId: number | null;
  disabled?: boolean;
  onAcademicSemesterChange: (value: number | null) => void;
  onStudyPlanChange: (value: number | null) => void;
}

export default function MyCoursesFilters({
  academicSemesters,
  studyPlans,
  academicSemesterId,
  studyPlanId,
  disabled = false,
  onAcademicSemesterChange,
  onStudyPlanChange,
}: MyCoursesFiltersProps) {
  const showSemesterFilter = academicSemesters.length > 0;
  const showStudyPlanFilter = studyPlans.length > 0;

  if (!showSemesterFilter && !showStudyPlanFilter) {
    return null;
  }

  return (
    <section className="my-courses-filters-panel">
      <header className="my-courses-filters-panel__header">
        <i className="bi bi-eye" aria-hidden="true" />
        <span>Filtry</span>
      </header>

      <div className="my-courses-filters-panel__body">
        <div className="my-courses-filters-grid">
          {showSemesterFilter ? (
            <label className="my-courses-filter-field">
              <span className="my-courses-filter-field__label">Wybierz semestr</span>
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

          {showStudyPlanFilter ? (
            <label className="my-courses-filter-field">
              <span className="my-courses-filter-field__label">Zmień plan studiów</span>
              <select
                className="my-courses-filter-select"
                disabled={disabled}
                onChange={(event) => {
                  const value = event.target.value;
                  onStudyPlanChange(value ? Number(value) : null);
                }}
                value={studyPlanId ?? ""}
              >
                {studyPlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.displayLabel?.trim() || plan.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </div>
    </section>
  );
}
