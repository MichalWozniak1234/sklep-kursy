import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Course } from "@/features/courses/types/course";
import CourseEditionCourseFilterModal from "@/features/course-editions/components/CourseEditionCourseFilterModal";
import { courseEditionStatusOptions } from "@/features/course-editions/types/courseEditionForm";
import type { Semester } from "@/features/semesters/types/semester";

interface CourseEditionFiltersProps {
  searchText: string;
  selectedCourseId: string;
  selectedSemesterId: string;
  selectedStatus: string;
  activeFilter: string;
  courses: Course[];
  semesters: Semester[];
  isCreateDisabled?: boolean;
  onSearchTextChange: (value: string) => void;
  onSelectedCourseIdChange: (value: string) => void;
  onSelectedSemesterIdChange: (value: string) => void;
  onSelectedStatusChange: (value: string) => void;
  onActiveFilterChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
}

export default function CourseEditionFilters({
  searchText,
  selectedCourseId,
  selectedSemesterId,
  selectedStatus,
  activeFilter,
  courses,
  semesters,
  isCreateDisabled = false,
  onSearchTextChange,
  onSelectedCourseIdChange,
  onSelectedSemesterIdChange,
  onSelectedStatusChange,
  onActiveFilterChange,
  onCreate,
  onRefresh,
}: CourseEditionFiltersProps) {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const selectedCourse =
    courses.find((course) => String(course.id) === selectedCourseId) ?? null;

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-courses">
          <Input
            containerClassName="field-wide"
            id="courseEditionSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Kod wydania, kurs, semestr, prowadzacy..."
            value={searchText}
          />

          <div className="field">
            <label htmlFor="courseEditionCourseFilterTrigger">Kurs</label>
            <button
              className="field-trigger-button"
              id="courseEditionCourseFilterTrigger"
              onClick={() => setIsCourseModalOpen(true)}
              type="button"
            >
              {selectedCourse
                ? `${selectedCourse.code} - ${selectedCourse.title}`
                : "Wszystkie"}
            </button>
          </div>

          <Select
            id="courseEditionSemesterFilter"
            label="Semestr"
            onValueChange={onSelectedSemesterIdChange}
            value={selectedSemesterId}
          >
            <option value="">Wszystkie</option>
            {semesters.map((semester) => (
              <option key={semester.id} value={semester.id}>
                {semester.name}
              </option>
            ))}
          </Select>

          <Select
            id="courseEditionStatusFilter"
            label="Status"
            onValueChange={onSelectedStatusChange}
            value={selectedStatus}
          >
            <option value="">Wszystkie</option>
            {courseEditionStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            id="courseEditionActiveFilter"
            label="Aktywnosc"
            onValueChange={onActiveFilterChange}
            value={activeFilter}
          >
            <option value="">Wszystkie</option>
            <option value="true">Tylko aktywne</option>
            <option value="false">Tylko nieaktywne</option>
          </Select>
        </div>

        <div className="actions-row filters-actions-row">
          <Button onClick={onCreate} disabled={isCreateDisabled}>
            Dodaj
          </Button>
          <div className="filters-actions-group">
            <Button onClick={onRefresh}>Odswiez</Button>
          </div>
        </div>
      </div>

      <CourseEditionCourseFilterModal
        courses={courses}
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSelectCourseId={onSelectedCourseIdChange}
        selectedCourseId={selectedCourseId}
      />
    </>
  );
}
