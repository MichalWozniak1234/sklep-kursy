import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import CourseFilterModal from "@/features/courses/components/CourseFilterModal";
import type { CourseListItem } from "@/features/courses/types/course";

interface CourseGroupFiltersProps {
  activeFilter: string;
  courses: CourseListItem[];
  isCreateDisabled: boolean;
  onActiveFilterChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onSelectedCourseIdChange: (value: string) => void;
  searchText: string;
  selectedCourseId: string;
}

export default function CourseGroupFilters({
  activeFilter,
  courses,
  isCreateDisabled,
  onActiveFilterChange,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onSelectedCourseIdChange,
  searchText,
  selectedCourseId,
}: CourseGroupFiltersProps) {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const selectedCourseLabel = useMemo(() => {
    if (!selectedCourseId) {
      return "Wszystkie kursy";
    }

    const selectedCourse = courses.find((course) => String(course.id) === selectedCourseId);
    return selectedCourse
      ? `${selectedCourse.code} | ${selectedCourse.subjectCode} - ${selectedCourse.subjectTitle}`
      : "Wszystkie kursy";
  }, [courses, selectedCourseId]);

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid">
          <Input
            containerClassName="field-wide"
            id="courseGroupSearch"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Kurs lub nazwa grupy"
            value={searchText}
          />
          <div className="field">
            <label htmlFor="courseGroupCourseFilterTrigger">Kurs</label>
            <button
              className="field-trigger-button"
              id="courseGroupCourseFilterTrigger"
              onClick={() => setIsCourseModalOpen(true)}
              type="button"
            >
              {selectedCourseLabel}
            </button>
          </div>
          <Select
            id="courseGroupActiveFilter"
            label="Status"
            onValueChange={onActiveFilterChange}
            value={activeFilter}
          >
            <option value="">Wszystkie</option>
            <option value="true">Aktywne</option>
            <option value="false">Nieaktywne</option>
          </Select>
        </div>

        <div className="actions-row filters-actions-row">
          <Button onClick={onCreate} disabled={isCreateDisabled}>
            Dodaj
          </Button>
          <div className="filters-actions-group">
            <Button onClick={onRefresh} disabled={isCreateDisabled}>
              Odswiez
            </Button>
          </div>
        </div>
      </div>

      <CourseFilterModal
        courses={courses}
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSelectCourseId={onSelectedCourseIdChange}
        selectedCourseId={selectedCourseId}
      />
    </>
  );
}
